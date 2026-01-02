package memory

import (
	"context"
	"sync"

	"go.uber.org/zap"
)

// Adapter implements an in-memory pub/sub adapter
type Adapter struct {
	mu       sync.RWMutex
	channels map[string]map[chan []byte]struct{}
	logger   *zap.Logger
}

// NewAdapter creates a new in-memory adapter
func NewAdapter(logger *zap.Logger) *Adapter {
	return &Adapter{
		channels: make(map[string]map[chan []byte]struct{}),
		logger:   logger,
	}
}

// Subscribe subscribes to a channel
func (a *Adapter) Subscribe(ctx context.Context, channel string) (<-chan []byte, error) {
	a.mu.Lock()
	defer a.mu.Unlock()

	ch := make(chan []byte, 100) // buffered channel

	if a.channels[channel] == nil {
		a.channels[channel] = make(map[chan []byte]struct{})
	}
	a.channels[channel][ch] = struct{}{}

	// Cleanup on context cancellation
	go func() {
		<-ctx.Done()
		a.Unsubscribe(context.Background(), channel)
	}()

	return ch, nil
}

// Publish publishes a message to a channel
func (a *Adapter) Publish(ctx context.Context, channel string, data []byte) error {
	a.mu.RLock()
	subs, ok := a.channels[channel]
	a.mu.RUnlock()

	if !ok {
		return nil // no subscribers
	}

	// Send to all subscribers (non-blocking)
	for ch := range subs {
		select {
		case ch <- data:
		default:
			// Channel full, skip
		}
	}

	return nil
}

// Unsubscribe unsubscribes from a channel
func (a *Adapter) Unsubscribe(ctx context.Context, channel string) error {
	a.mu.Lock()
	defer a.mu.Unlock()

	subs, ok := a.channels[channel]
	if !ok {
		return nil
	}

	// Close and remove all channels (in practice, we'd track which one to remove)
	// For simplicity, we'll just remove the channel entry if empty
	// In a real implementation, we'd need to track which subscription belongs to which caller
	delete(a.channels, channel)
	for ch := range subs {
		close(ch)
	}

	return nil
}

// Close closes the adapter
func (a *Adapter) Close() error {
	a.mu.Lock()
	defer a.mu.Unlock()

	for channel, subs := range a.channels {
		for ch := range subs {
			close(ch)
		}
		delete(a.channels, channel)
	}

	return nil
}

