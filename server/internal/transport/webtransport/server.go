package webtransport

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io"
	"net"
	"net/http"
	"sync"
	"time"

	"github.com/h3channels/server/internal/auth"
	"github.com/h3channels/server/internal/config"
	"github.com/h3channels/server/internal/hub"
	"github.com/h3channels/server/internal/metrics"
	"github.com/h3channels/server/internal/protocol"
	"github.com/h3channels/server/internal/protocol/framing"
	"github.com/h3channels/server/internal/rate"
	"github.com/quic-go/quic-go"
	"github.com/quic-go/webtransport-go"
	"go.uber.org/zap"
	"google.golang.org/protobuf/proto"
)

// Server handles WebTransport connections
type Server struct {
	cfg          *config.Config
	hub          *hub.Hub
	logger       *zap.Logger
	wtServer     *webtransport.Server
	sessions     map[string]*Session
	mu           sync.RWMutex
	rateLimiters map[string]*rate.Limiter
}

// Session represents a WebTransport session
type Session struct {
	id          string
	user        *auth.User
	conn        *webtransport.Session
	controlStream webtransport.Stream
	hub         *hub.Hub
	cfg         *config.Config
	logger      *zap.Logger
	rateLimiter *rate.Limiter
	subs        map[uint32]string // channel_id -> stream_id
	mu          sync.RWMutex
	ctx         context.Context
	cancel      context.CancelFunc
}

// NewServer creates a new WebTransport server
func NewServer(cfg *config.Config, h *hub.Hub, logger *zap.Logger) *Server {
	return &Server{
		cfg:          cfg,
		hub:          h,
		logger:       logger,
		sessions:     make(map[string]*Session),
		rateLimiters: make(map[string]*rate.Limiter),
	}
}

// StartHTTP3 starts the HTTP/3 server with WebTransport support
func (s *Server) StartHTTP3(httpServer *http.Server) error {
	wtServer, err := webtransport.NewServer(webtransport.Options{})
	if err != nil {
		return fmt.Errorf("failed to create WebTransport server: %w", err)
	}
	s.wtServer = wtServer

	// Create QUIC transport
	udpAddr, err := net.ResolveUDPAddr("udp", s.cfg.Addr)
	if err != nil {
		return fmt.Errorf("failed to resolve UDP addr: %w", err)
	}

	udpConn, err := net.ListenUDP("udp", udpAddr)
	if err != nil {
		return fmt.Errorf("failed to listen UDP: %w", err)
	}

	tr := &quic.Transport{
		Conn: udpConn,
	}

	quicConfig := &quic.Config{
		MaxIdleTimeout: 30 * time.Second,
	}

	listener, err := tr.Listen(quicConfig, httpServer.TLSConfig)
	if err != nil {
		return fmt.Errorf("failed to create QUIC listener: %w", err)
	}

	// Use the QUIC listener for HTTP/3
	return httpServer.Serve(listener)
}

// Handle handles WebTransport connection requests
func (s *Server) Handle(w http.ResponseWriter, r *http.Request) {
	// Extract auth token from query
	token := r.URL.Query().Get("token")

	// Authenticate
	authProvider := auth.NewProvider(s.cfg, s.logger)
	user, err := authProvider.Authenticate(r.Context(), token)
	if err != nil {
		s.logger.Warn("Authentication failed", zap.Error(err))
		w.WriteHeader(http.StatusUnauthorized)
		return
	}

	// Accept WebTransport session
	session, err := s.wtServer.Upgrade(w, r)
	if err != nil {
		s.logger.Error("Failed to upgrade to WebTransport", zap.Error(err))
		return
	}

	// Create session ID
	sessionID := generateSessionID()

	// Create rate limiter
	limiter := rate.NewLimiter(s.cfg.RateLimit.PublishPerSecond, s.cfg.RateLimit.Burst)

	// Create session
	sess := &Session{
		id:          sessionID,
		user:        user,
		conn:        session,
		hub:         s.hub,
		cfg:         s.cfg,
		logger:      s.logger,
		rateLimiter: limiter,
		subs:        make(map[uint32]string),
	}
	sess.ctx, sess.cancel = context.WithCancel(context.Background())

	// Register session
	s.mu.Lock()
	s.sessions[sessionID] = sess
	s.rateLimiters[sessionID] = limiter
	s.mu.Unlock()

	s.hub.RegisterSession(sess)
	metrics.IncWTSessions()

	// Handle session
	go sess.handle()

	s.logger.Info("WebTransport session established", zap.String("session_id", sessionID))
}

// handle handles a WebTransport session
func (sess *Session) handle() {
	defer func() {
		sess.hub.UnregisterSession(sess.id)
		metrics.DecWTSessions()
		sess.conn.CloseWithError(0, "session closed")
	}()

	// Accept control stream (bidirectional)
	stream, err := sess.conn.AcceptStream(sess.ctx)
	if err != nil {
		sess.logger.Debug("Failed to accept control stream", zap.Error(err))
		return
	}
	sess.controlStream = stream

	// Read ClientHello
	var envelope protocol.Envelope
	if err := framing.ReadLengthPrefixed(stream, &envelope); err != nil {
		sess.logger.Debug("Failed to read ClientHello", zap.Error(err))
		return
	}

	// Parse envelope payload (simplified - would use generated protobuf)
	// For now, assume it's a ClientHello
	_, ok := envelope.Payload.(*protocol.Envelope_ClientHello)
	if !ok {
		sess.sendError("INVALID", "expected ClientHello")
		return
	}

	// Send ServerHello
	serverHello := &protocol.Envelope{
		Payload: &protocol.Envelope_ServerHello{
			ServerHello: &protocol.ServerHello{
				SessionId:        sess.id,
				HeartbeatMs:      uint32(sess.cfg.Hub.HeartbeatInterval.Milliseconds()),
				MaxDatagramBytes: 1200, // typical QUIC datagram size
				ServerTimeUnixMs: time.Now().UnixMilli(),
			},
		},
	}

	if err := sess.sendEnvelope(serverHello); err != nil {
		sess.logger.Debug("Failed to send ServerHello", zap.Error(err))
		return
	}

	// Handle control messages
	sess.handleControlStream(stream)
}

// handleControlStream handles messages on the control stream
func (sess *Session) handleControlStream(stream webtransport.Stream) {
	for {
		var envelope protocol.Envelope
		if err := framing.ReadLengthPrefixed(stream, &envelope); err != nil {
			if err != io.EOF {
				sess.logger.Debug("Failed to read envelope", zap.Error(err))
			}
			return
		}

		sess.handleMessage(&envelope)
	}
}

// handleMessage handles a protocol message
func (sess *Session) handleMessage(envelope *protocol.Envelope) {
	switch msg := envelope.Payload.(type) {
	case *protocol.Envelope_Subscribe:
		if msg.Subscribe != nil {
			sess.handleSubscribe(msg.Subscribe)
		}
	case *protocol.Envelope_Unsubscribe:
		if msg.Unsubscribe != nil {
			sess.handleUnsubscribe(msg.Unsubscribe)
		}
	case *protocol.Envelope_Publish:
		if msg.Publish != nil {
			sess.handlePublish(msg.Publish)
		}
	case *protocol.Envelope_Ping:
		if msg.Ping != nil {
			sess.handlePing(msg.Ping)
		}
	default:
		sess.sendError("INVALID", "unexpected message type")
	}
}

// handleSubscribe handles a Subscribe message
func (sess *Session) handleSubscribe(sub *protocol.Subscribe) {
	channelID, streamID, err := sess.hub.Subscribe(sess.ctx, sess.id, sub.Channel, sub.Mode)
	if err != nil {
		sess.sendError("INVALID", err.Error())
		return
	}

	sess.mu.Lock()
	sess.subs[channelID] = streamID
	sess.mu.Unlock()

	// Send SubAck
	subAck := &protocol.Envelope{
		Payload: &protocol.Envelope_SubAck{
			SubAck: &protocol.SubAck{
				Channel:   sub.Channel,
				ChannelId: channelID,
				Mode:      sub.Mode,
				StreamId:  streamID,
			},
		},
	}

	if err := sess.sendEnvelope(subAck); err != nil {
		sess.logger.Debug("Failed to send SubAck", zap.Error(err))
	}
}

// handleUnsubscribe handles an Unsubscribe message
func (sess *Session) handleUnsubscribe(unsub *protocol.Unsubscribe) {
	if err := sess.hub.Unsubscribe(sess.ctx, sess.id, unsub.ChannelId); err != nil {
		sess.sendError("INVALID", err.Error())
		return
	}

	sess.mu.Lock()
	delete(sess.subs, unsub.ChannelId)
	sess.mu.Unlock()
}

// handlePublish handles a Publish message
func (sess *Session) handlePublish(pub *protocol.Publish) {
	// Check rate limit
	if !sess.rateLimiter.Allow() {
		metrics.IncRateLimited()
		sess.sendError("RATE_LIMITED", "publish rate limit exceeded")
		return
	}

	contentType := pub.ContentType
	if contentType == "" {
		contentType = protocol.ContentTypeJSON
	}

	if err := sess.hub.Publish(sess.ctx, sess.id, pub.ChannelId, contentType, pub.PayloadBytes, pub.PreferMode); err != nil {
		sess.sendError("INVALID", err.Error())
		return
	}
}

// handlePing handles a Ping message
func (sess *Session) handlePing(ping *protocol.Ping) {
	pong := &protocol.Envelope{
		Payload: &protocol.Envelope_Pong{
			Pong: &protocol.Pong{
				UnixMs: time.Now().UnixMilli(),
			},
		},
	}
	sess.sendEnvelope(pong)
}

// Send sends an envelope to the client
func (sess *Session) Send(ctx context.Context, envelope *protocol.Envelope) error {
	// Try to send as datagram first (for DATAGRAM mode)
	if sess.conn != nil {
		data, ok := envelope.Payload.(*protocol.Envelope_Data)
		if ok {
			// Try datagram
			buf, err := proto.Marshal(envelope)
			if err == nil {
				if err := sess.conn.SendDatagram(buf); err == nil {
					return nil
				}
			}
		}
	}

	// Fallback to control stream
	return sess.sendEnvelope(envelope)
}

// sendEnvelope sends an envelope on the control stream
func (sess *Session) sendEnvelope(envelope *protocol.Envelope) error {
	if sess.controlStream == nil {
		return fmt.Errorf("control stream not available")
	}
	return framing.WriteLengthPrefixed(sess.controlStream, envelope)
}

// sendError sends an error message
func (sess *Session) sendError(code, message string) {
	errMsg := &protocol.Envelope{
		Payload: &protocol.Envelope_Error{
			Error: &protocol.Error{
				Code:    code,
				Message: message,
			},
		},
	}
	sess.sendEnvelope(errMsg)
}

// Subscribe is called by hub to set up a subscription stream
func (sess *Session) Subscribe(ctx context.Context, channelID uint32, mode protocol.SubscriptionMode, streamID string) error {
	if mode != protocol.SubscriptionMode_RELIABLE_STREAM {
		return nil // DATAGRAM mode uses datagrams, no stream needed
	}

	// Accept unidirectional stream from server
	stream, err := sess.conn.AcceptUniStream(ctx)
	if err != nil {
		return err
	}

	// Send stream init marker (empty Data message)
	initData := &protocol.Data{
		ChannelId: channelID,
	}
	initEnvelope := &protocol.Envelope{
		Payload: &protocol.Envelope_Data{Data: initData},
	}

	if err := framing.WriteLengthPrefixed(stream, initEnvelope); err != nil {
		return err
	}

	// Store stream for delivery
	sess.mu.Lock()
	sess.subs[channelID] = streamID
	sess.mu.Unlock()

	return nil
}

// Unsubscribe is called by hub
func (sess *Session) Unsubscribe(ctx context.Context, channelID uint32) error {
	sess.mu.Lock()
	delete(sess.subs, channelID)
	sess.mu.Unlock()
	return nil
}

// ID returns the session ID
func (sess *Session) ID() string {
	return sess.id
}

// User returns the authenticated user
func (sess *Session) User() *auth.User {
	return sess.user
}

// Close closes the session
func (sess *Session) Close() error {
	sess.cancel()
	if sess.conn != nil {
		return sess.conn.CloseWithError(0, "session closed")
	}
	return nil
}

// Shutdown shuts down the WebTransport server
func (s *Server) Shutdown(ctx context.Context) error {
	s.mu.Lock()
	for _, sess := range s.sessions {
		sess.Close()
	}
	s.mu.Unlock()
	return nil
}

func generateSessionID() string {
	b := make([]byte, 16)
	rand.Read(b)
	return hex.EncodeToString(b)
}

