//go:generate protoc --go_out=. --go_opt=paths=source_relative --go-grpc_out=. --go-grpc_opt=paths=source_relative ../../proto/h3channels.proto

package main

// This file triggers protobuf generation
// Run: go generate ./...

