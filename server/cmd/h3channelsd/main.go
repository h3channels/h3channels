package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/h3channels/server/internal/config"
	"github.com/h3channels/server/internal/hub"
	"github.com/h3channels/server/internal/metrics"
	"github.com/h3channels/server/internal/pubsub/memory"
	"github.com/h3channels/server/internal/pubsub/redis"
	"github.com/h3channels/server/internal/transport"
	"go.uber.org/zap"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Initialize logger
	var logger *zap.Logger
	if cfg.Dev {
		logger, _ = zap.NewDevelopment()
	} else {
		logger, _ = zap.NewProduction()
	}
	defer logger.Sync()

	logger.Info("Starting H3Channels server",
		zap.String("version", "0.1.0"),
		zap.String("addr", cfg.Addr),
		zap.Bool("tls", cfg.TLS.Enabled),
		zap.String("pubsub", cfg.PubSub.Adapter),
	)

	// Initialize metrics
	metrics.Init()
	logger.Info("Metrics initialized", zap.String("endpoint", "/metrics"))

	// Initialize pub/sub adapter
	var pubsubAdapter hub.PubSubAdapter
	switch cfg.PubSub.Adapter {
	case "redis":
		rdb := redis.NewClient(cfg.PubSub.Redis)
		pubsubAdapter = redis.NewAdapter(rdb, logger)
		logger.Info("Using Redis pub/sub adapter", zap.String("addr", cfg.PubSub.Redis.Addr))
	case "memory", "":
		pubsubAdapter = memory.NewAdapter(logger)
		logger.Info("Using in-memory pub/sub adapter")
	default:
		logger.Fatal("Unknown pub/sub adapter", zap.String("adapter", cfg.PubSub.Adapter))
	}

	// Initialize hub
	h := hub.New(cfg, pubsubAdapter, logger)

	// Initialize transport server
	transportServer := transport.NewServer(cfg, h, logger)

	// Start HTTP/1.1 server for metrics and health
	mux := http.NewServeMux()
	mux.Handle("/metrics", metrics.Handler())
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})
	mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
		if cfg.PubSub.Adapter == "redis" {
			if redisAdapter, ok := pubsubAdapter.(*redis.Adapter); ok {
				if err := redisAdapter.HealthCheck(context.Background()); err != nil {
					w.WriteHeader(http.StatusServiceUnavailable)
					w.Write([]byte(fmt.Sprintf("Redis unavailable: %v", err)))
					return
				}
			}
		}
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	httpServer := &http.Server{
		Addr:    cfg.MetricsAddr,
		Handler: mux,
	}

	// Start HTTP server for metrics
	go func() {
		logger.Info("Starting metrics server", zap.String("addr", cfg.MetricsAddr))
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("Metrics server failed", zap.Error(err))
		}
	}()

	// Start transport server
	serverErr := make(chan error, 1)
	go func() {
		if err := transportServer.Start(); err != nil {
			serverErr <- err
		}
	}()

	// Wait for interrupt signal
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)

	select {
	case sig := <-sigChan:
		logger.Info("Received shutdown signal", zap.String("signal", sig.String()))
	case err := <-serverErr:
		logger.Fatal("Server error", zap.Error(err))
	}

	// Graceful shutdown
	logger.Info("Initiating graceful shutdown...")
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := transportServer.Shutdown(ctx); err != nil {
		logger.Error("Error shutting down transport server", zap.Error(err))
	}

	if err := httpServer.Shutdown(ctx); err != nil {
		logger.Error("Error shutting down HTTP server", zap.Error(err))
	}

	if err := h.Shutdown(ctx); err != nil {
		logger.Error("Error shutting down hub", zap.Error(err))
	}

	logger.Info("Shutdown complete")
}

