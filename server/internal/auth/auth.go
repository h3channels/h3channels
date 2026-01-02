package auth

import (
	"context"
	"fmt"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/h3channels/server/internal/config"
	"go.uber.org/zap"
)

// User represents an authenticated user
type User struct {
	ID    string
	Token string
}

// AuthProvider defines the interface for authentication and authorization
type AuthProvider interface {
	Authenticate(ctx context.Context, token string) (*User, error)
	AllowSubscribe(ctx context.Context, user *User, channel string) bool
	AllowPublish(ctx context.Context, user *User, channelID uint32, channel string) bool
}

// Provider implements AuthProvider
type Provider struct {
	cfg    *config.Config
	logger *zap.Logger
}

// NewProvider creates a new auth provider
func NewProvider(cfg *config.Config, logger *zap.Logger) *Provider {
	return &Provider{
		cfg:    cfg,
		logger: logger,
	}
}

// Authenticate validates a token and returns a user
func (p *Provider) Authenticate(ctx context.Context, token string) (*User, error) {
	if token == "" {
		if p.cfg.Auth.AllowPublic {
			return &User{ID: "anonymous", Token: ""}, nil
		}
		return nil, fmt.Errorf("authentication required")
	}

	// Check dev token
	if token == p.cfg.Auth.DevToken {
		return &User{ID: "dev", Token: token}, nil
	}

	// Check JWT if enabled
	if p.cfg.Auth.JWTEnabled && p.cfg.Auth.JWTSecret != "" {
		user, err := p.authenticateJWT(token)
		if err == nil {
			return user, nil
		}
		p.logger.Debug("JWT authentication failed", zap.Error(err))
	}

	return nil, fmt.Errorf("invalid token")
}

func (p *Provider) authenticateJWT(tokenString string) (*User, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(p.cfg.Auth.JWTSecret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
		userID, _ := claims["sub"].(string)
		if userID == "" {
			userID, _ = claims["user_id"].(string)
		}
		if userID == "" {
			return nil, fmt.Errorf("missing user ID in token")
		}
		return &User{ID: userID, Token: tokenString}, nil
	}

	return nil, fmt.Errorf("invalid token claims")
}

// AllowSubscribe checks if a user can subscribe to a channel
func (p *Provider) AllowSubscribe(ctx context.Context, user *User, channel string) bool {
	// Public channels (prefixed with "public:" or no prefix) are allowed if AllowPublic is true
	if p.cfg.Auth.AllowPublic {
		if strings.HasPrefix(channel, "public:") || !strings.Contains(channel, ":") {
			return true
		}
	}

	// Authenticated users can subscribe to any channel
	if user != nil && user.ID != "anonymous" {
		return true
	}

	// Deny by default
	return false
}

// AllowPublish checks if a user can publish to a channel
func (p *Provider) AllowPublish(ctx context.Context, user *User, channelID uint32, channel string) bool {
	// Anonymous users cannot publish
	if user == nil || user.ID == "anonymous" {
		return false
	}

	// Authenticated users can publish
	return true
}

