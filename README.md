# H3Channels

**HTTP/3 (QUIC) + WebTransport realtime Pub/Sub protocol with automatic WebSocket fallback**

H3Channels is a production-ready, end-to-end realtime pub/sub system that leverages HTTP/3 and WebTransport for low-latency, high-throughput message delivery, with automatic fallback to WebSocket for maximum compatibility.

## Features

- 🚀 **HTTP/3 + WebTransport**: Ultra-low latency with QUIC datagrams and reliable streams
- 🔄 **Automatic Fallback**: Seamlessly falls back to WebSocket when WebTransport is unavailable
- 📦 **Multiple Delivery Modes**: 
  - **Datagram mode**: Fast, unreliable delivery for "latest wins" scenarios (price feeds, telemetry)
  - **Reliable stream mode**: Guaranteed ordered delivery for critical messages (chat, notifications)
- 🔐 **Authentication & Authorization**: Token-based auth with JWT support and channel-level permissions
- ⚡ **High Performance**: Supports thousands of channels and connections
- 📊 **Observability**: Built-in Prometheus metrics and OpenTelemetry tracing hooks
- 🐳 **Production Ready**: Docker Compose setup with Redis, Prometheus, and Grafana
- 🔧 **Developer Friendly**: TypeScript SDK with strong types, auto-reconnect, and freshness tracking

## Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Browser   │────────▶│   H3Channels │────────▶│    Redis    │
│     SDK     │◀────────│    Server    │◀────────│  (Pub/Sub)  │
└─────────────┘         └──────────────┘         └─────────────┘
      │                        │
      │ WebTransport/WS        │ HTTP/3 + WebTransport
      │                        │ WebSocket fallback
      │                        │
      ▼                        ▼
┌─────────────┐         ┌──────────────┐
│   Node.js   │         │  Prometheus  │
│     SDK     │         │   Metrics    │
└─────────────┘         └──────────────┘
```

## Quick Start

### Prerequisites

- **Go 1.22+** for the server
- **Node.js 18+** and **pnpm 8+** for SDK and demo
- **mkcert** for local TLS certificates (recommended)
- **Docker & Docker Compose** for infrastructure (optional)

### 1. Generate TLS Certificates

WebTransport requires TLS. For local development, use `mkcert`:

```bash
# Install mkcert (if not already installed)
# macOS: brew install mkcert
# Linux: See https://github.com/FiloSottile/mkcert

# Create certs directory
mkdir -p infra/certs

# Generate local CA and certificates
mkcert -install
mkcert -key-file infra/certs/key.pem -cert-file infra/certs/cert.pem localhost 127.0.0.1 ::1

# Verify certificates were created
ls -la infra/certs/
```

### 2. Install Dependencies

```bash
# Install pnpm if not already installed
npm install -g pnpm

# Install all dependencies
pnpm install
```

### 3. Generate Protobuf Files

```bash
# Generate Go protobuf files
cd server
go generate ./...

# Generate TypeScript protobuf files (if using buf)
cd ../packages/protocol-ts
pnpm proto
```

### 4. Start Infrastructure (Docker Compose)

```bash
# Start Redis, Prometheus, and Grafana
docker-compose -f infra/docker-compose.yml up -d

# Verify services are running
docker-compose -f infra/docker-compose.yml ps
```

### 5. Start the Server

```bash
cd server

# Set environment variables (or use defaults)
export TLS_ENABLED=true
export TLS_CERT_FILE=../infra/certs/cert.pem
export TLS_KEY_FILE=../infra/certs/key.pem
export AUTH_DEV_TOKEN=devtoken
export PUBSUB_ADAPTER=redis
export PUBSUB_REDIS_ADDR=localhost:6379

# Run the server
go run cmd/h3channelsd/main.go
```

The server will start on:
- **HTTPS/HTTP3**: `https://localhost:8443` (WebTransport endpoint: `/wt`)
- **WebSocket**: `wss://localhost:8443/ws`
- **Metrics**: `http://localhost:8080/metrics`
- **Health**: `http://localhost:8080/healthz`

### 6. Start the Demo App

```bash
# In a new terminal
cd apps/demo-next

# Set environment variables
export NEXT_PUBLIC_SERVER_URL=https://localhost:8443
export NEXT_PUBLIC_TOKEN=devtoken

# Start Next.js dev server
pnpm dev
```

Open `http://localhost:3000` in your browser. The demo app will:
- Connect via WebTransport (if supported) or fall back to WebSocket
- Show connection state and transport mode
- Allow subscribing to price feeds (datagram), telemetry (datagram), and chat (reliable)
- Publish messages and see them in real-time
- Simulate network chaos with configurable message drop rate

## Usage

### Browser SDK

```typescript
import { connect, SubscriptionMode } from '@h3channels/sdk';

const client = await connect({
  url: 'https://localhost:8443',
  token: 'devtoken',
  prefer: 'webtransport', // auto by default
  fallback: true,
});

// Subscribe to a price feed (datagram mode - fast, unreliable)
const pricesSub = await client.subscribe('prices:SOL/USDC', {
  mode: SubscriptionMode.DATAGRAM,
});

pricesSub.onMessage((msg) => {
  console.log('Price update:', msg.data);
  // Client automatically drops stale messages based on seq
});

// Subscribe to chat (reliable mode - guaranteed delivery)
const chatSub = await client.subscribe('chat:room:1', {
  mode: SubscriptionMode.RELIABLE_STREAM,
});

chatSub.onMessage((msg) => {
  console.log('Chat message:', msg.data);
});

// Publish a message
await client.publish('chat:room:1', {
  text: 'Hello, world!',
  user: 'alice',
});

// Monitor connection state
client.on('state', (state) => {
  console.log('Connection state:', state); // connecting | connected | fallback | reconnecting | disconnected
});

// Cleanup
await pricesSub.unsubscribe();
await chatSub.unsubscribe();
await client.disconnect();
```

### Node.js SDK

```typescript
import { connect, SubscriptionMode } from '@h3channels/sdk';

// Node.js automatically uses WebSocket transport
const client = await connect({
  url: 'wss://localhost:8443',
  token: 'devtoken',
  prefer: 'websocket',
});

// Same API as browser SDK
const sub = await client.subscribe('notifications:user:123', {
  mode: SubscriptionMode.RELIABLE_STREAM,
});

sub.onMessage((msg) => {
  console.log('Notification:', msg.data);
});
```

## Configuration

### Server Configuration

The server can be configured via environment variables:

```bash
# Server
ADDR=:8443                    # Server address
METRICS_ADDR=:8080            # Metrics/health endpoint address
DEV=true                      # Development mode (verbose logging)

# TLS
TLS_ENABLED=true               # Enable TLS (required for WebTransport)
TLS_CERT_FILE=cert.pem        # TLS certificate file
TLS_KEY_FILE=key.pem          # TLS private key file

# Authentication
AUTH_DEV_TOKEN=devtoken       # Dev mode token
AUTH_JWT_ENABLED=false        # Enable JWT authentication
AUTH_JWT_SECRET=              # JWT secret (HS256)
AUTH_ALLOW_PUBLIC=true        # Allow public channel subscriptions

# Pub/Sub
PUBSUB_ADAPTER=redis          # memory or redis
PUBSUB_REDIS_ADDR=localhost:6379
PUBSUB_REDIS_PASSWORD=
PUBSUB_REDIS_DB=0

# Rate Limiting
RATE_LIMIT_PUBLISH_PER_SECOND=10.0
RATE_LIMIT_BURST=20

# Hub
HUB_MAX_STREAM_QUEUE_SIZE=1000
HUB_DATAGRAM_DROP_LIMIT=10000
HUB_HEARTBEAT_INTERVAL=30s
```

### Docker Compose

The `infra/docker-compose.yml` includes:
- **Redis**: Pub/Sub backend for multi-instance deployments
- **Prometheus**: Metrics collection
- **Grafana**: Metrics visualization (pre-provisioned datasource)

Access:
- Grafana: `http://localhost:3000` (admin/admin)
- Prometheus: `http://localhost:9090`

## Protocol

H3Channels uses Protocol Buffers for message serialization. The protocol supports:

1. **Connection Handshake**: `ClientHello` → `ServerHello`
2. **Subscriptions**: `Subscribe` → `SubAck` (with channel ID and stream ID)
3. **Publishing**: `Publish` → (fanout to subscribers)
4. **Message Delivery**: `Data` messages with sequence numbers
5. **Heartbeat**: `Ping` → `Pong`

### Message Framing

- **Reliable Streams**: uvarint length prefix + protobuf message
- **Datagrams**: Single protobuf message per datagram

### Channel IDs

Channels are assigned stable 32-bit IDs using xxhash32 for consistent hashing across instances.

## Development

### Project Structure

```
/
├── proto/              # Protobuf definitions
├── server/             # Go server
│   ├── cmd/           # Main entry point
│   └── internal/      # Internal packages
├── packages/
│   ├── protocol-ts/   # TypeScript protocol types
│   └── sdk-js/        # Client SDK
├── apps/
│   └── demo-next/     # Next.js demo app
└── infra/             # Docker Compose, Prometheus, Grafana
```

### Building

```bash
# Build everything
pnpm build

# Build server
cd server
go build ./cmd/h3channelsd

# Build SDK
pnpm --filter @h3channels/sdk build
```

### Testing

```bash
# Run all tests
make test

# Go tests
cd server && go test ./...

# TypeScript tests
pnpm -r test
```

### Linting

```bash
# Lint everything
make lint

# Go linting
cd server && golangci-lint run

# TypeScript linting
pnpm -r lint
```

## Troubleshooting

### WebTransport Not Working

1. **Check TLS**: WebTransport requires TLS. Ensure certificates are valid and trusted.
2. **Check UDP**: WebTransport uses UDP. Ensure port 8443/UDP is not blocked.
3. **Browser Support**: WebTransport is supported in Chrome 97+, Edge 97+, but not in Firefox/Safari yet.
4. **Fallback**: The SDK automatically falls back to WebSocket if WebTransport fails.

### Connection Issues

1. **Certificate Errors**: Use `mkcert` for local development or ensure certificates are trusted.
2. **CORS**: For browser clients, ensure the server allows your origin (configured in WebSocket upgrader).
3. **Firewall**: Ensure ports 8443 (HTTPS/QUIC) and 8080 (metrics) are accessible.

### Redis Connection Issues

1. **Check Redis**: `docker-compose -f infra/docker-compose.yml ps redis`
2. **Check Address**: Ensure `PUBSUB_REDIS_ADDR` matches Docker service name (`redis:6379` in Docker, `localhost:6379` locally)

### Performance Issues

1. **Check Metrics**: Visit `http://localhost:8080/metrics` to see connection counts, message rates, etc.
2. **Backpressure**: If you see `BACKPRESSURE` errors, increase `HUB_MAX_STREAM_QUEUE_SIZE` or reduce publish rate.
3. **Rate Limiting**: Adjust `RATE_LIMIT_PUBLISH_PER_SECOND` if legitimate publishes are being rate-limited.

## Production Deployment

### Requirements

- TLS certificates (Let's Encrypt recommended)
- Redis cluster for multi-instance deployments
- Load balancer with HTTP/3 support (or use WebSocket-only mode)
- Monitoring (Prometheus + Grafana)

### Environment Variables

Set production environment variables:

```bash
export DEV=false
export TLS_ENABLED=true
export TLS_CERT_FILE=/etc/ssl/certs/h3channels.pem
export TLS_KEY_FILE=/etc/ssl/private/h3channels.key
export AUTH_JWT_ENABLED=true
export AUTH_JWT_SECRET=<strong-secret>
export PUBSUB_ADAPTER=redis
export PUBSUB_REDIS_ADDR=redis-cluster:6379
```

### Docker Deployment

```bash
# Build image
docker build -t h3channels:latest server/

# Run with docker-compose
docker-compose -f infra/docker-compose.yml up -d
```

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Roadmap

- [ ] mTLS support for enhanced security
- [ ] RBAC channel policies
- [ ] Multi-tenant mode with org/project keys
- [ ] Message persistence/durability
- [ ] Client-side message queuing
- [ ] Compression support
- [ ] GraphQL subscription bridge

