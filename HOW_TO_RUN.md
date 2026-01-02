# How to Run H3Channels

This guide provides step-by-step instructions to get H3Channels running locally.

## Prerequisites

1. **Go 1.22+**: [Install Go](https://golang.org/dl/)
2. **Node.js 18+**: [Install Node.js](https://nodejs.org/)
3. **pnpm 8+**: `npm install -g pnpm`
4. **mkcert**: For local TLS certificates
   - macOS: `brew install mkcert`
   - Linux: See [mkcert installation](https://github.com/FiloSottile/mkcert)
5. **Docker & Docker Compose**: For infrastructure (optional but recommended)

## Step 1: Generate TLS Certificates

WebTransport requires TLS. Generate local certificates:

```bash
# Install mkcert CA
mkcert -install

# Create certs directory
mkdir -p infra/certs

# Generate certificates
mkcert -key-file infra/certs/key.pem -cert-file infra/certs/cert.pem localhost 127.0.0.1 ::1

# Verify
ls -la infra/certs/
# Should show cert.pem and key.pem
```

## Step 2: Install Dependencies

```bash
# Install pnpm if not already installed
npm install -g pnpm

# Install all dependencies
pnpm install
```

## Step 3: Start Infrastructure

```bash
# Start Redis, Prometheus, and Grafana
docker-compose -f infra/docker-compose.yml up -d

# Verify services are running
docker-compose -f infra/docker-compose.yml ps

# Expected output:
# NAME                STATUS
# redis               Up
# prometheus          Up
# grafana            Up
```

## Step 4: Generate Protobuf Files (Optional)

If you modify the protocol, regenerate protobuf files:

```bash
# Generate Go protobuf files
cd server
protoc --go_out=. --go_opt=paths=source_relative ../proto/h3channels.proto

# Or use the script
bash ../scripts/gen-proto.sh
```

## Step 5: Start the Server

```bash
cd server

# Set environment variables
export TLS_ENABLED=true
export TLS_CERT_FILE=../infra/certs/cert.pem
export TLS_KEY_FILE=../infra/certs/key.pem
export AUTH_DEV_TOKEN=devtoken
export PUBSUB_ADAPTER=redis
export PUBSUB_REDIS_ADDR=localhost:6379

# Run the server
go run cmd/h3channelsd/main.go
```

Expected output:
```
INFO    Starting H3Channels server    {"version": "0.1.0", "addr": ":8443", "tls": true, "pubsub": "redis"}
INFO    Metrics initialized    {"endpoint": "/metrics"}
INFO    Using Redis pub/sub adapter    {"addr": "localhost:6379"}
INFO    Starting metrics server    {"addr": ":8080"}
INFO    Starting HTTP/3 server    {"addr": ":8443"}
```

## Step 6: Start the Demo App

In a new terminal:

```bash
cd apps/demo-next

# Set environment variables
export NEXT_PUBLIC_SERVER_URL=https://localhost:8443
export NEXT_PUBLIC_TOKEN=devtoken

# Start Next.js
pnpm dev
```

Expected output:
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
```

## Step 7: Open the Demo

1. Open `http://localhost:3000` in your browser (Chrome or Edge recommended for WebTransport support)
2. Click "Connect"
3. You should see:
   - Connection state: "connected" or "fallback"
   - Transport mode indicator

## Step 8: Test Features

### Subscribe to Price Feed

1. Click "Subscribe" under "Prices Feed (Datagram)"
2. Messages should appear in real-time
3. Sequence numbers should increment

### Subscribe to Chat

1. Click "Subscribe" under "Chat Room (Reliable Stream)"
2. Type a message and click "Send"
3. Message should appear in the chat list

### Test Chaos Mode

1. Move the "Chaos Mode" slider to 50%
2. Subscribe to a feed
3. Some messages should be dropped (simulated client-side)

## Verify Server Health

```bash
# Health check
curl http://localhost:8080/healthz
# Expected: OK

# Readiness check
curl http://localhost:8080/readyz
# Expected: OK

# Metrics
curl http://localhost:8080/metrics
# Should show Prometheus metrics
```

## Access Monitoring

- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090

## Troubleshooting

### Certificate Errors

If you see certificate errors in the browser:

1. Ensure mkcert CA is installed: `mkcert -install`
2. Regenerate certificates: `mkcert -key-file infra/certs/key.pem -cert-file infra/certs/cert.pem localhost`

### Connection Fails

1. Check server logs for errors
2. Verify TLS certificates exist: `ls -la infra/certs/`
3. Check Redis is running: `docker-compose -f infra/docker-compose.yml ps redis`

### WebTransport Not Working

1. Use Chrome 97+ or Edge 97+
2. Check browser console for errors
3. Verify UDP port 8443 is not blocked
4. SDK will automatically fall back to WebSocket

### Redis Connection Issues

1. Check Redis is running: `docker-compose -f infra/docker-compose.yml ps`
2. Test Redis connection: `docker-compose -f infra/docker-compose.yml exec redis redis-cli ping`
3. Should return: `PONG`

## Next Steps

- Read the [main README](README.md) for API documentation
- Explore the [SDK documentation](packages/sdk-js/README.md)
- Check out the [protocol specification](proto/h3channels.proto)

