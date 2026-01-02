package rate

import (
	"sync"
	"time"
)

// Limiter implements a token bucket rate limiter
type Limiter struct {
	mu          sync.Mutex
	tokens      float64
	capacity    float64
	refillRate  float64 // tokens per second
	lastRefill  time.Time
}

// NewLimiter creates a new rate limiter
func NewLimiter(ratePerSecond float64, burst int) *Limiter {
	return &Limiter{
		tokens:     float64(burst),
		capacity:  float64(burst),
		refillRate: ratePerSecond,
		lastRefill: time.Now(),
	}
}

// Allow checks if a request is allowed
func (l *Limiter) Allow() bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := time.Now()
	elapsed := now.Sub(l.lastRefill).Seconds()
	
	// Refill tokens
	l.tokens += elapsed * l.refillRate
	if l.tokens > l.capacity {
		l.tokens = l.capacity
	}
	l.lastRefill = now

	// Check if we have tokens
	if l.tokens >= 1.0 {
		l.tokens -= 1.0
		return true
	}

	return false
}

