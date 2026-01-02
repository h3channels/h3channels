package protocol

import (
	"errors"
	"fmt"
)

var (
	ErrSessionNotFound = errors.New("session not found")
	ErrChannelNotFound = errors.New("channel not found")
	ErrNotSubscribed   = errors.New("not subscribed")
	ErrUnauthorized    = errors.New("unauthorized")
	ErrRateLimited     = errors.New("rate limited")
	ErrInvalidMessage  = errors.New("invalid message")
)

// Envelope and other message types are generated from protobuf
// This file provides helper functions and constants

const ProtocolVersion = "1"

// ContentType constants
const (
	ContentTypeJSON = "application/json"
	ContentTypeText = "text/plain"
	ContentTypeBinary = "application/octet-stream"
)

