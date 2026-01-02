# H3Channels Architecture

## Overview

H3Channels is a realtime pub/sub system built on HTTP/3 (QUIC) and WebTransport, with automatic WebSocket fallback.

## Components

### Server (Go)

- **Transport Layer**: Handles WebTransport and WebSocket connections
- **Hub**: Manages sessions, subscriptions, and message routing
- **Pub/Sub Adapters**: In-memory (dev) and Redis (production) backends
- **Auth**: Token-based authentication with JWT support
- **Rate Limiting**: Token bucket rate limiter per connection
- **Metrics**: Prometheus metrics for observability
- **Tracing**: OpenTelemetry hooks (placeholder)

### Client SDK (TypeScript)

- **WebTransport Transport**: Primary transport for browsers
- **WebSocket Transport**: Fallback transport
- **Auto-reconnect**: Exponential backoff with jitter
- **Freshness Tracking**: Automatic stale message dropping for datagrams
- **Type Safety**: Strong TypeScript types

### Protocol

- **Protobuf**: All messages serialized with Protocol Buffers
- **Framing**: Length-prefixed for reliable streams, raw for datagrams
- **Channel IDs**: Stable 32-bit hashes (xxhash32)

## Message Flow

### Subscription Flow

1. Client sends `Subscribe` message
2. Server assigns channel ID (hash of channel name)
3. Server creates subscription and opens stream (for reliable mode)
4. Server sends `SubAck` with channel ID and stream ID
5. Server starts delivering messages

### Publish Flow

1. Client sends `Publish` message with channel ID
2. Server validates auth and rate limits
3. Server publishes to pub/sub adapter
4. Pub/sub adapter notifies all subscribers
5. Server delivers messages to subscribers based on their mode

### Delivery Modes

- **Datagram**: Fast, unreliable. Messages sent as QUIC datagrams. Client drops stale messages based on sequence numbers.
- **Reliable Stream**: Guaranteed ordered delivery. Messages queued and delivered via unidirectional stream.

## Scalability

- **Single Instance**: In-memory adapter for development
- **Multi-Instance**: Redis adapter for horizontal scaling
- **Backpressure**: Bounded queues for reliable streams. Disconnect subscribers if queue full.

## Security

- **TLS Required**: WebTransport requires TLS
- **Token Auth**: Dev token or JWT
- **Channel Permissions**: Subscribe allowed for public channels, publish requires auth
- **Origin Checks**: WebSocket origin validation (configurable)

## Observability

- **Metrics**: Prometheus metrics at `/metrics`
- **Health**: `/healthz` (liveness) and `/readyz` (readiness)
- **Logging**: Structured logging with zap
- **Tracing**: OpenTelemetry hooks (to be implemented)

## Deployment

- **Docker**: Single binary, minimal image
- **Docker Compose**: Redis + Prometheus + Grafana
- **Kubernetes**: Ready for K8s deployment (add manifests)

## Future Enhancements

- mTLS support
- RBAC channel policies
- Multi-tenant mode
- Message persistence
- Compression
- GraphQL bridge

