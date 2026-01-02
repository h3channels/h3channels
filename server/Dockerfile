FROM golang:1.22-alpine AS builder

WORKDIR /build

# Install dependencies
RUN apk add --no-cache git make

# Copy go mod files
COPY go.mod go.sum ./
RUN go mod download

# Copy source
COPY . .

# Generate protobuf (if needed)
# RUN go generate ./...

# Build
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o h3channelsd ./cmd/h3channelsd

FROM alpine:latest

RUN apk --no-cache add ca-certificates wget

WORKDIR /root/

COPY --from=builder /build/h3channelsd .

EXPOSE 8443 8080

CMD ["./h3channelsd"]

