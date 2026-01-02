# Contributing to H3Channels

Thank you for your interest in contributing to H3Channels!

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `pnpm install`
3. Generate TLS certificates: See [HOW_TO_RUN.md](HOW_TO_RUN.md)
4. Start infrastructure: `docker-compose -f infra/docker-compose.yml up -d`
5. Run the server: `cd server && go run cmd/h3channelsd/main.go`

## Code Style

### Go

- Use `golangci-lint` for linting
- Follow Go best practices and idioms
- Add tests for new functionality
- Document exported functions and types

### TypeScript

- Use ESLint for linting
- Follow TypeScript best practices
- Add type definitions for all public APIs
- Write tests using Vitest

## Testing

```bash
# Run all tests
make test

# Run Go tests
cd server && go test ./...

# Run TypeScript tests
pnpm -r test
```

## Submitting Changes

1. Create a feature branch from `main`
2. Make your changes
3. Add tests
4. Ensure all tests pass
5. Run linters: `make lint`
6. Submit a pull request with a clear description

## Protocol Changes

If you modify the protocol:

1. Update `proto/h3channels.proto`
2. Regenerate protobuf files: `make proto`
3. Update both Go and TypeScript implementations
4. Update documentation

## Questions?

Open an issue or start a discussion!

