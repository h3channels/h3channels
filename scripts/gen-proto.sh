#!/bin/bash
# Generate protobuf files for Go and TypeScript

set -e

echo "Generating protobuf files..."

# Generate Go protobuf files
echo "Generating Go protobuf files..."
cd server
protoc \
  --go_out=. \
  --go_opt=paths=source_relative \
  --go-grpc_out=. \
  --go-grpc_opt=paths=source_relative \
  ../proto/h3channels.proto

# Generate TypeScript protobuf files (if using buf)
# cd ../packages/protocol-ts
# pnpm proto

echo "Protobuf generation complete!"

