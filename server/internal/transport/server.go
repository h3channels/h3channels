package transport

import (
	"context"
	"crypto/tls"
	"fmt"
	"net/http"

	"github.com/h3channels/server/internal/config"
	"github.com/h3channels/server/internal/hub"
	"github.com/h3channels/server/internal/transport/webtransport"
	"github.com/h3channels/server/internal/transport/websocket"
	"go.uber.org/zap"
)

// Server manages WebTransport and WebSocket transports
type Server struct {
	cfg          *config.Config
	hub          *hub.Hub
	logger       *zap.Logger
	wtServer     *webtransport.Server
	wsServer     *websocket.Server
	httpServer   *http.Server
	quicListener *http.Server
}

// NewServer creates a new transport server
func NewServer(cfg *config.Config, h *hub.Hub, logger *zap.Logger) *Server {
	return &Server{
		cfg:    cfg,
		hub:    h,
		logger: logger,
	}
}

// Start starts the transport server
func (s *Server) Start() error {
	mux := http.NewServeMux()

	// Initialize WebTransport server
	s.wtServer = webtransport.NewServer(s.cfg, s.hub, s.logger)
	mux.HandleFunc("/wt", s.wtServer.Handle)

	// Initialize WebSocket server
	s.wsServer = websocket.NewServer(s.cfg, s.hub, s.logger)
	mux.HandleFunc("/ws", s.wsServer.Handle)

	// Create TLS config if enabled
	var tlsConfig *tls.Config
	if s.cfg.TLS.Enabled {
		cert, err := tls.LoadX509KeyPair(s.cfg.TLS.CertFile, s.cfg.TLS.KeyFile)
		if err != nil {
			return fmt.Errorf("failed to load TLS cert: %w", err)
		}
		tlsConfig = &tls.Config{
			Certificates: []tls.Certificate{cert},
			NextProtos:   []string{"h3", "h2", "http/1.1"},
		}
		s.logger.Info("TLS enabled", zap.String("cert", s.cfg.TLS.CertFile))
	} else {
		s.logger.Warn("TLS disabled - WebTransport requires TLS")
	}

	// Create HTTP/3 server for WebTransport
	if s.cfg.TLS.Enabled {
		s.quicListener = &http.Server{
			Addr:      s.cfg.Addr,
			Handler:   mux,
			TLSConfig: tlsConfig,
		}

		// Start HTTP/3 server
		s.logger.Info("Starting HTTP/3 server", zap.String("addr", s.cfg.Addr))
		return s.wtServer.StartHTTP3(s.quicListener)
	}

	// Fallback to HTTP/1.1 for WebSocket only (dev mode)
	s.httpServer = &http.Server{
		Addr:    s.cfg.Addr,
		Handler: mux,
	}
	s.logger.Info("Starting HTTP/1.1 server (WebSocket only)", zap.String("addr", s.cfg.Addr))
	return s.httpServer.ListenAndServe()
}

// Shutdown gracefully shuts down the server
func (s *Server) Shutdown(ctx context.Context) error {
	if s.wtServer != nil {
		if err := s.wtServer.Shutdown(ctx); err != nil {
			s.logger.Error("Error shutting down WebTransport server", zap.Error(err))
		}
	}

	if s.wsServer != nil {
		if err := s.wsServer.Shutdown(ctx); err != nil {
			s.logger.Error("Error shutting down WebSocket server", zap.Error(err))
		}
	}

	if s.quicListener != nil {
		if err := s.quicListener.Shutdown(ctx); err != nil {
			s.logger.Error("Error shutting down QUIC listener", zap.Error(err))
		}
	}

	if s.httpServer != nil {
		if err := s.httpServer.Shutdown(ctx); err != nil {
			s.logger.Error("Error shutting down HTTP server", zap.Error(err))
		}
	}

	return nil
}

