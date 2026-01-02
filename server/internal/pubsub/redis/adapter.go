package redis

import (
	"context"

	"github.com/go-redis/redis/v8"
	"github.com/h3channels/server/internal/config"
	"go.uber.org/zap"
)

// Client wraps redis client
type Client struct {
	*redis.Client
}

// NewClient creates a new Redis client
func NewClient(cfg config.RedisConfig) *Client {
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.Addr,
		Password: cfg.Password,
		DB:       cfg.DB,
	})
	return &Client{Client: rdb}
}

// Adapter implements a Redis pub/sub adapter
type Adapter struct {
	client *Client
	logger *zap.Logger
	ctx    context.Context
	cancel context.CancelFunc
}

// NewAdapter creates a new Redis adapter
func NewAdapter(client *Client, logger *zap.Logger) *Adapter {
	ctx, cancel := context.WithCancel(context.Background())
	return &Adapter{
		client: client,
		logger: logger,
		ctx:    ctx,
		cancel: cancel,
	}
}

// Subscribe subscribes to a channel
func (a *Adapter) Subscribe(ctx context.Context, channel string) (<-chan []byte, error) {
	// Use Redis pub/sub
	pubsub := a.client.Subscribe(ctx, channel)
	
	// Create a channel to forward messages
	ch := make(chan []byte, 100)

	go func() {
		defer close(ch)
		chMsg := pubsub.Channel()
		for {
			select {
			case <-a.ctx.Done():
				return
			case <-ctx.Done():
				return
			case msg, ok := <-chMsg:
				if !ok {
					return
				}
				select {
				case ch <- []byte(msg.Payload):
				case <-a.ctx.Done():
					return
				case <-ctx.Done():
					return
				}
			}
		}
	}()

	return ch, nil
}

// Publish publishes a message to a channel
func (a *Adapter) Publish(ctx context.Context, channel string, data []byte) error {
	return a.client.Publish(ctx, channel, data).Err()
}

// Unsubscribe unsubscribes from a channel
func (a *Adapter) Unsubscribe(ctx context.Context, channel string) error {
	// Redis pubsub will be closed when context is cancelled
	return nil
}

// Close closes the adapter
func (a *Adapter) Close() error {
	a.cancel()
	return a.client.Close()
}

// HealthCheck checks Redis connectivity
func (a *Adapter) HealthCheck(ctx context.Context) error {
	return a.client.Ping(ctx).Err()
}

