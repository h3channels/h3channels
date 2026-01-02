package websocket

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io"
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/websocket"
	"github.com/h3channels/server/internal/auth"
	"github.com/h3channels/server/internal/config"
	"github.com/h3channels/server/internal/hub"
	"github.com/h3channels/server/internal/metrics"
	"github.com/h3channels/server/internal/protocol"
	"github.com/h3channels/server/internal/protocol/framing"
	"github.com/h3channels/server/internal/rate"
	"go.uber.org/zap"
	"google.golang.org/protobuf/proto"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		// In production, check origin properly
		return true
	},
}

// Server handles WebSocket connections
type Server struct {
	cfg          *config.Config
	hub          *hub.Hub
	logger       *zap.Logger
	sessions     map[string]*Session
	mu           sync.RWMutex
	rateLimiters map[string]*rate.Limiter
}

// Session represents a WebSocket session
type Session struct {
	id          string
	user        *auth.User
	conn        *websocket.Conn
	hub         *hub.Hub
	cfg         *config.Config
	logger      *zap.Logger
	rateLimiter *rate.Limiter
	subs        map[uint32]bool // channel_id -> subscribed
	mu          sync.RWMutex
	ctx         context.Context
	cancel      context.CancelFunc
	writeMu     sync.Mutex
}

// NewServer creates a new WebSocket server
func NewServer(cfg *config.Config, h *hub.Hub, logger *zap.Logger) *Server {
	return &Server{
		cfg:          cfg,
		hub:          h,
		logger:       logger,
		sessions:     make(map[string]*Session),
		rateLimiters: make(map[string]*rate.Limiter),
	}
}

// Handle handles WebSocket connection requests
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

	// Upgrade to WebSocket
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		s.logger.Error("Failed to upgrade to WebSocket", zap.Error(err))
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
		conn:        conn,
		hub:         s.hub,
		cfg:         s.cfg,
		logger:      s.logger,
		rateLimiter: limiter,
		subs:        make(map[uint32]bool),
	}
	sess.ctx, sess.cancel = context.WithCancel(context.Background())

	// Register session
	s.mu.Lock()
	s.sessions[sessionID] = sess
	s.rateLimiters[sessionID] = limiter
	s.mu.Unlock()

	s.hub.RegisterSession(sess)
	metrics.IncWSSessions()

	// Handle session
	go sess.handle()

	s.logger.Info("WebSocket session established", zap.String("session_id", sessionID))
}

// handle handles a WebSocket session
func (sess *Session) handle() {
	defer func() {
		sess.hub.UnregisterSession(sess.id)
		metrics.DecWSSessions()
		sess.conn.Close()
	}()

	// Read ClientHello
	_, reader, err := sess.conn.NextReader()
	if err != nil {
		sess.logger.Debug("Failed to get reader", zap.Error(err))
		return
	}

	var envelope protocol.Envelope
	if err := framing.ReadLengthPrefixed(reader, &envelope); err != nil {
		sess.logger.Debug("Failed to read ClientHello", zap.Error(err))
		return
	}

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
				MaxDatagramBytes: 0, // WebSocket doesn't support datagrams
				ServerTimeUnixMs: time.Now().UnixMilli(),
			},
		},
	}

	if err := sess.sendEnvelope(serverHello); err != nil {
		sess.logger.Debug("Failed to send ServerHello", zap.Error(err))
		return
	}

	// Handle messages
	for {
		messageType, reader, err := sess.conn.NextReader()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				sess.logger.Debug("WebSocket error", zap.Error(err))
			}
			return
		}

		if messageType != websocket.BinaryMessage {
			sess.logger.Debug("Unexpected message type", zap.Int("type", messageType))
			continue
		}

		var envelope protocol.Envelope
		if err := framing.ReadLengthPrefixed(reader, &envelope); err != nil {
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
	// WebSocket always uses reliable mode (no datagrams)
	mode := protocol.SubscriptionMode_RELIABLE_STREAM
	if sub.Mode == protocol.SubscriptionMode_DATAGRAM {
		// Degrade to reliable but keep seq for freshness
		mode = protocol.SubscriptionMode_RELIABLE_STREAM
	}

	channelID, streamID, err := sess.hub.Subscribe(sess.ctx, sess.id, sub.Channel, mode)
	if err != nil {
		sess.sendError("INVALID", err.Error())
		return
	}

	sess.mu.Lock()
	sess.subs[channelID] = true
	sess.mu.Unlock()

	// Send SubAck
	subAck := &protocol.Envelope{
		Payload: &protocol.Envelope_SubAck{
			SubAck: &protocol.SubAck{
				Channel:   sub.Channel,
				ChannelId: channelID,
				Mode:      mode,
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
	return sess.sendEnvelope(envelope)
}

// sendEnvelope sends an envelope over WebSocket
func (sess *Session) sendEnvelope(envelope *protocol.Envelope) error {
	sess.writeMu.Lock()
	defer sess.writeMu.Unlock()

	writer, err := sess.conn.NextWriter(websocket.BinaryMessage)
	if err != nil {
		return err
	}
	defer writer.Close()

	return framing.WriteLengthPrefixed(writer, envelope)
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

// Subscribe is called by hub (no-op for WebSocket, handled via Send)
func (sess *Session) Subscribe(ctx context.Context, channelID uint32, mode protocol.SubscriptionMode, streamID string) error {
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
		return sess.conn.Close()
	}
	return nil
}

// Shutdown shuts down the WebSocket server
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

