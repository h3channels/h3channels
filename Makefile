.PHONY: dev test lint proto clean docker-build docker-up docker-down

# Development
dev:
	@echo "Starting development environment..."
	@docker-compose -f infra/docker-compose.yml up -d redis prometheus grafana
	@echo "Waiting for services to be ready..."
	@sleep 3
	@cd server && go run cmd/h3channelsd/main.go &
	@cd apps/demo-next && pnpm dev &
	@echo "Development servers started. Press Ctrl+C to stop."

# Testing
test:
	@echo "Running Go tests..."
	@cd server && go test ./...
	@echo "Running TypeScript tests..."
	@pnpm -r test

# Linting
lint:
	@echo "Linting Go code..."
	@cd server && golangci-lint run || echo "Install golangci-lint: go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest"
	@echo "Linting TypeScript code..."
	@pnpm -r lint

# Protobuf generation
proto:
	@echo "Generating Protobuf files..."
	@pnpm proto

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	@cd server && go clean -cache -testcache
	@pnpm -r clean
	@rm -rf packages/*/dist packages/*/node_modules apps/*/.next apps/*/node_modules

# Docker
docker-build:
	@echo "Building Docker images..."
	@docker-compose -f infra/docker-compose.yml build

docker-up:
	@echo "Starting Docker services..."
	@docker-compose -f infra/docker-compose.yml up -d

docker-down:
	@echo "Stopping Docker services..."
	@docker-compose -f infra/docker-compose.yml down

