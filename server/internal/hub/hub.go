package hub

import (
	"context"
	"sync"
	"time"

	"github.com/cespare/xxhash/v2"
	"github.com/h3channels/server/internal/auth"
	"github.com/h3channels/server/internal/config"
	"github.com/h3channels/server/internal/metrics"
	"github.com/h3channels/server/internal/protocol"
	"go.uber.org/zap"
)

// Session represents a connected client session
type Session interface {
	ID() string
	User() *auth.User
	Send(ctx context.Context, msg *protocol.Envelope) error
	Subscribe(ctx context.Context, channelID uint32, mode protocol.SubscriptionMode, streamID string) error
	Unsubscribe(ctx context.Context, channelID uint32) error
	Close() error
}

// PubSubAdapter defines the interface for pub/sub backends
type PubSubAdapter interface {
	Subscribe(ctx context.Context, channel string) (<-chan []byte, error)
	Publish(ctx context.Context, channel string, data []byte) error
	Unsubscribe(ctx context.Context, channel string) error
	Close() error
}

// Hub manages all sessions and channel subscriptions
type Hub struct {
	cfg          *config.Config
	authProvider *auth.Provider
	pubsub       PubSubAdapter
	logger       *zap.Logger

	mu       sync.RWMutex
	sessions map[string]Session
	channels map[uint32]*Channel

	seqMu    sync.Mutex
	sequences map[uint32]uint64 // channel_id -> sequence number

	shutdown chan struct{}
	wg       sync.WaitGroup
}

// Channel represents a channel with its subscribers
type Channel struct {
	Name      string
	ID        uint32
	Subs      map[string]*Subscription // session_id -> subscription
	PubSubSub <-chan []byte            // pub/sub adapter subscription
	mu        sync.RWMutex
}

// Subscription represents a session's subscription to a channel
type Subscription struct {
	SessionID string
	Mode      protocol.SubscriptionMode
	StreamID  string
	Queue     chan *protocol.Data // bounded queue for reliable streams
}

// New creates a new hub
func New(cfg *config.Config, pubsub PubSubAdapter, logger *zap.Logger) *Hub {
	h := &Hub{
		cfg:       cfg,
		authProvider: auth.NewProvider(cfg, logger),
		pubsub:    pubsub,
		logger:    logger,
		sessions:  make(map[string]Session),
		channels:  make(map[uint32]*Channel),
		sequences: make(map[uint32]uint64),
		shutdown:  make(chan struct{}),
	}

	// Start background goroutine for processing pub/sub messages
	h.wg.Add(1)
	go h.processPubSubMessages()

	return h
}

// RegisterSession registers a new session
func (h *Hub) RegisterSession(session Session) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.sessions[session.ID()] = session
	metrics.IncConnections()
	h.logger.Info("Session registered", zap.String("session_id", session.ID()))
}

// UnregisterSession removes a session
func (h *Hub) UnregisterSession(sessionID string) {
	h.mu.Lock()
	defer h.mu.Unlock()

	session, ok := h.sessions[sessionID]
	if !ok {
		return
	}

	delete(h.sessions, sessionID)
	metrics.DecConnections()

	// Unsubscribe from all channels
	for channelID, ch := range h.channels {
		ch.mu.Lock()
		if sub, ok := ch.Subs[sessionID]; ok {
			delete(ch.Subs, sessionID)
			if sub.Queue != nil {
				close(sub.Queue)
			}
			h.logger.Debug("Unsubscribed session from channel",
				zap.String("session_id", sessionID),
				zap.Uint32("channel_id", channelID),
			)
		}
		ch.mu.Unlock()
	}

	h.logger.Info("Session unregistered", zap.String("session_id", sessionID))
}

// GetOrCreateChannel gets or creates a channel
func (h *Hub) GetOrCreateChannel(name string) (uint32, *Channel) {
	channelID := h.channelID(name)

	h.mu.Lock()
	defer h.mu.Unlock()

	ch, ok := h.channels[channelID]
	if !ok {
		ch = &Channel{
			Name: name,
			ID:   channelID,
			Subs: make(map[string]*Subscription),
		}
		h.channels[channelID] = ch
		h.logger.Debug("Channel created", zap.String("name", name), zap.Uint32("id", channelID))
	}

	return channelID, ch
}

// channelID computes a stable 32-bit hash for a channel name
func (h *Hub) channelID(name string) uint32 {
	return uint32(xxhash.Sum64String(name) & 0xFFFFFFFF)
}

// Subscribe subscribes a session to a channel
func (h *Hub) Subscribe(ctx context.Context, sessionID string, channel string, mode protocol.SubscriptionMode) (uint32, string, error) {
	session, ok := h.getSession(sessionID)
	if !ok {
		return 0, "", protocol.ErrSessionNotFound
	}

	user := session.User()
	if !h.authProvider.AllowSubscribe(ctx, user, channel) {
		metrics.IncAuthFailures()
		return 0, "", protocol.ErrUnauthorized
	}

	channelID, ch := h.GetOrCreateChannel(channel)

	ch.mu.Lock()
	defer ch.mu.Unlock()

	// Check if already subscribed
	if _, ok := ch.Subs[sessionID]; ok {
		return channelID, ch.Subs[sessionID].StreamID, nil
	}

	// Create subscription
	sub := &Subscription{
		SessionID: sessionID,
		Mode:      mode,
	}

	// For reliable streams, create a bounded queue
	if mode == protocol.SubscriptionMode_RELIABLE_STREAM {
		sub.Queue = make(chan *protocol.Data, h.cfg.Hub.MaxStreamQueueSize)
		sub.StreamID = generateStreamID()
	}

	ch.Subs[sessionID] = sub
	metrics.IncSubscriptions()

	// Subscribe to pub/sub adapter if this is the first subscriber
	if ch.PubSubSub == nil {
		pubsubCh, err := h.pubsub.Subscribe(ctx, channel)
		if err != nil {
			delete(ch.Subs, sessionID)
			metrics.DecSubscriptions()
			return 0, "", err
		}
		ch.PubSubSub = pubsubCh
	}

	// Start delivery goroutine for reliable streams
	if mode == protocol.SubscriptionMode_RELIABLE_STREAM {
		h.wg.Add(1)
		go h.deliverReliableStream(ctx, session, ch, sub)
	}

	h.logger.Info("Subscription created",
		zap.String("session_id", sessionID),
		zap.String("channel", channel),
		zap.Uint32("channel_id", channelID),
		zap.String("mode", mode.String()),
	)

	return channelID, sub.StreamID, nil
}

// Unsubscribe removes a subscription
func (h *Hub) Unsubscribe(ctx context.Context, sessionID string, channelID uint32) error {
	h.mu.RLock()
	ch, ok := h.channels[channelID]
	h.mu.RUnlock()

	if !ok {
		return protocol.ErrChannelNotFound
	}

	ch.mu.Lock()
	defer ch.mu.Unlock()

	sub, ok := ch.Subs[sessionID]
	if !ok {
		return protocol.ErrNotSubscribed
	}

	delete(ch.Subs, sessionID)
	if sub.Queue != nil {
		close(sub.Queue)
	}
	metrics.DecSubscriptions()

	// If no more subscribers, unsubscribe from pub/sub
	if len(ch.Subs) == 0 {
		if err := h.pubsub.Unsubscribe(ctx, ch.Name); err != nil {
			h.logger.Warn("Failed to unsubscribe from pub/sub", zap.Error(err))
		}
		ch.PubSubSub = nil
	}

	return nil
}

// Publish publishes a message to a channel
func (h *Hub) Publish(ctx context.Context, sessionID string, channelID uint32, contentType string, payload []byte, preferMode protocol.SubscriptionMode) error {
	session, ok := h.getSession(sessionID)
	if !ok {
		return protocol.ErrSessionNotFound
	}

	user := session.User()
	h.mu.RLock()
	ch, ok := h.channels[channelID]
	h.mu.RUnlock()

	if !ok {
		return protocol.ErrChannelNotFound
	}

	// Check publish permission (we need channel name, so we use the channel from the map)
	if !h.authProvider.AllowPublish(ctx, user, channelID, ch.Name) {
		metrics.IncAuthFailures()
		return protocol.ErrUnauthorized
	}

	// Increment sequence number
	h.seqMu.Lock()
	h.sequences[channelID]++
	seq := h.sequences[channelID]
	h.seqMu.Unlock()

	// Create data message
	data := &protocol.Data{
		ChannelId:     channelID,
		ContentType:   contentType,
		PayloadBytes:  payload,
		Seq:           seq,
		SentUnixMs:    time.Now().UnixMilli(),
	}

	// Publish to pub/sub adapter
	if err := h.pubsub.Publish(ctx, ch.Name, payload); err != nil {
		return err
	}

	metrics.IncPublishes()
	return nil
}

// processPubSubMessages processes messages from the pub/sub adapter
func (h *Hub) processPubSubMessages() {
	defer h.wg.Done()

	for {
		select {
		case <-h.shutdown:
			return
		default:
		}

		// Check all channels for new messages
		h.mu.RLock()
		channels := make([]*Channel, 0, len(h.channels))
		for _, ch := range h.channels {
			if ch.PubSubSub != nil {
				channels = append(channels, ch)
			}
		}
		h.mu.RUnlock()

		for _, ch := range channels {
			select {
			case payload, ok := <-ch.PubSubSub:
				if !ok {
					continue
				}
				h.distributeMessage(ch, payload)
			default:
			}
		}

		time.Sleep(10 * time.Millisecond) // small delay to avoid busy loop
	}
}

// distributeMessage distributes a message to all subscribers of a channel
func (h *Hub) distributeMessage(ch *Channel, payload []byte) {
	h.seqMu.Lock()
	h.sequences[ch.ID]++
	seq := h.sequences[ch.ID]
	sentTime := time.Now().UnixMilli()
	h.seqMu.Unlock()

	data := &protocol.Data{
		ChannelId:    ch.ID,
		ContentType:  "application/json", // default, could be enhanced
		PayloadBytes: payload,
		Seq:          seq,
		SentUnixMs:   sentTime,
	}

	ch.mu.RLock()
	subs := make([]*Subscription, 0, len(ch.Subs))
	for _, sub := range ch.Subs {
		subs = append(subs, sub)
	}
	ch.mu.RUnlock()

	for _, sub := range subs {
		session, ok := h.getSession(sub.SessionID)
		if !ok {
			continue
		}

		switch sub.Mode {
		case protocol.SubscriptionMode_DATAGRAM:
			// Try to send as datagram (non-blocking)
			select {
			case <-h.shutdown:
				return
			default:
				if err := session.Send(context.Background(), &protocol.Envelope{
					Payload: &protocol.Envelope_Data{Data: data},
				}); err != nil {
					h.logger.Debug("Failed to send datagram", zap.Error(err))
					metrics.IncDatagramDrops()
				} else {
					metrics.IncDatagramsSent()
				}
			}
		case protocol.SubscriptionMode_RELIABLE_STREAM:
			// Queue for reliable delivery
			select {
			case sub.Queue <- data:
				metrics.IncStreamMessagesQueued()
			default:
				// Queue full - disconnect subscriber
				h.logger.Warn("Stream queue full, disconnecting subscriber",
					zap.String("session_id", sub.SessionID),
					zap.Uint32("channel_id", ch.ID),
				)
				metrics.IncBackpressureDisconnects()
				session.Send(context.Background(), &protocol.Envelope{
					Payload: &protocol.Envelope_Error{
						Error: &protocol.Error{
							Code:    "BACKPRESSURE",
							Message: "Stream queue full",
						},
					},
				})
				go h.Unsubscribe(context.Background(), sub.SessionID, ch.ID)
			}
		}
	}
}

// deliverReliableStream delivers messages from the queue to a reliable stream
func (h *Hub) deliverReliableStream(ctx context.Context, session Session, ch *Channel, sub *Subscription) {
	defer h.wg.Done()

	for {
		select {
		case <-h.shutdown:
			return
		case <-ctx.Done():
			return
		case data, ok := <-sub.Queue:
			if !ok {
				return
			}

			envelope := &protocol.Envelope{
				Payload: &protocol.Envelope_Data{Data: data},
			}

			if err := session.Send(ctx, envelope); err != nil {
				h.logger.Debug("Failed to deliver reliable stream message", zap.Error(err))
				return
			}

			metrics.IncStreamMessagesSent()
		}
	}
}

// getSession gets a session by ID (thread-safe)
func (h *Hub) getSession(sessionID string) (Session, bool) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	session, ok := h.sessions[sessionID]
	return session, ok
}

// Shutdown gracefully shuts down the hub
func (h *Hub) Shutdown(ctx context.Context) error {
	close(h.shutdown)

	// Close all sessions
	h.mu.Lock()
	for _, session := range h.sessions {
		session.Close()
	}
	h.mu.Unlock()

	// Wait for goroutines
	done := make(chan struct{})
	go func() {
		h.wg.Wait()
		close(done)
	}()

	select {
	case <-done:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

// generateStreamID generates a unique stream ID
func generateStreamID() string {
	return time.Now().Format("20060102150405") + "-" + randomString(8)
}

func randomString(n int) string {
	const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, n)
	for i := range b {
		b[i] = letters[time.Now().UnixNano()%int64(len(letters))]
	}
	return string(b)
}

