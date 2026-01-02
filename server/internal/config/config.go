package config

import (
	"fmt"
	"os"
	"time"

	"github.com/ilyakaznacheev/cleanenv"
)

type Config struct {
	Dev         bool          `env:"DEV" env-default:"true"`
	Addr        string        `env:"ADDR" env-default:":8443"`
	MetricsAddr string        `env:"METRICS_ADDR" env-default:":8080"`
	TLS         TLSConfig     `env-prefix:"TLS_"`
	Auth        AuthConfig    `env-prefix:"AUTH_"`
	PubSub      PubSubConfig  `env-prefix:"PUBSUB_"`
	RateLimit   RateLimitConfig `env-prefix:"RATE_LIMIT_"`
	Hub         HubConfig     `env-prefix:"HUB_"`
}

type TLSConfig struct {
	Enabled  bool   `env:"ENABLED" env-default:"true"`
	CertFile string `env:"CERT_FILE" env-default:"cert.pem"`
	KeyFile  string `env:"KEY_FILE" env-default:"key.pem"`
}

type AuthConfig struct {
	DevToken    string `env:"DEV_TOKEN" env-default:"devtoken"`
	JWTEnabled  bool   `env:"JWT_ENABLED" env-default:"false"`
	JWTSecret   string `env:"JWT_SECRET" env-default:""`
	AllowPublic bool   `env:"ALLOW_PUBLIC" env-default:"true"` // allow subscribe to public channels without auth
}

type PubSubConfig struct {
	Adapter string      `env:"ADAPTER" env-default:"memory"` // memory or redis
	Redis   RedisConfig `env-prefix:"REDIS_"`
}

type RedisConfig struct {
	Addr     string `env:"ADDR" env-default:"localhost:6379"`
	Password string `env:"PASSWORD" env-default:""`
	DB       int    `env:"DB" env-default:"0"`
}

type RateLimitConfig struct {
	PublishPerSecond float64 `env:"PUBLISH_PER_SECOND" env-default:"10.0"`
	Burst            int     `env:"BURST" env-default:"20"`
}

type HubConfig struct {
	MaxStreamQueueSize int           `env:"MAX_STREAM_QUEUE_SIZE" env-default:"1000"`
	DatagramDropLimit  int           `env:"DATAGRAM_DROP_LIMIT" env-default:"10000"`
	HeartbeatInterval  time.Duration `env:"HEARTBEAT_INTERVAL" env-default:"30s"`
}

func Load() (*Config, error) {
	var cfg Config

	// Try to load from .env file if it exists
	if _, err := os.Stat(".env"); err == nil {
		if err := cleanenv.ReadEnv(&cfg); err != nil {
			return nil, fmt.Errorf("failed to read env: %w", err)
		}
	} else {
		// Load from environment only
		if err := cleanenv.ReadEnv(&cfg); err != nil {
			return nil, fmt.Errorf("failed to read env: %w", err)
		}
	}

	// Validate
	if cfg.TLS.Enabled && (cfg.TLS.CertFile == "" || cfg.TLS.KeyFile == "") {
		return nil, fmt.Errorf("TLS enabled but cert/key files not specified")
	}

	return &cfg, nil
}

func (c *Config) Print() {
	fmt.Printf("H3Channels Server Configuration:\n")
	fmt.Printf("  Dev: %v\n", c.Dev)
	fmt.Printf("  Addr: %s\n", c.Addr)
	fmt.Printf("  Metrics Addr: %s\n", c.MetricsAddr)
	fmt.Printf("  TLS Enabled: %v\n", c.TLS.Enabled)
	if c.TLS.Enabled {
		fmt.Printf("  TLS Cert: %s\n", c.TLS.CertFile)
		fmt.Printf("  TLS Key: %s\n", c.TLS.KeyFile)
	}
	fmt.Printf("  Auth Dev Token: %s\n", c.Auth.DevToken)
	fmt.Printf("  Auth JWT Enabled: %v\n", c.Auth.JWTEnabled)
	fmt.Printf("  PubSub Adapter: %s\n", c.PubSub.Adapter)
	if c.PubSub.Adapter == "redis" {
		fmt.Printf("  Redis Addr: %s\n", c.PubSub.Redis.Addr)
	}
	fmt.Printf("  Rate Limit: %.1f req/s (burst: %d)\n", c.RateLimit.PublishPerSecond, c.RateLimit.Burst)
	fmt.Printf("  Max Stream Queue: %d\n", c.Hub.MaxStreamQueueSize)
	fmt.Printf("  Heartbeat Interval: %v\n", c.Hub.HeartbeatInterval)
}

