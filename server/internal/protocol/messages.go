package protocol

// This file will be generated from protobuf
// For now, we define the types manually to allow compilation

import "google.golang.org/protobuf/proto"

// Envelope wraps all protocol messages
type Envelope struct {
	Payload isEnvelope_Payload `protobuf_oneof:"payload"`
}

type isEnvelope_Payload interface {
	isEnvelope_Payload()
}

// ClientHello message
type ClientHello struct {
	ProtocolVersion string   `protobuf:"bytes,1,opt,name=protocol_version"`
	ClientId        string   `protobuf:"bytes,2,opt,name=client_id"`
	AuthToken       string   `protobuf:"bytes,3,opt,name=auth_token"`
	Capabilities    []string `protobuf:"bytes,4,rep,name=capabilities"`
}

func (*ClientHello) isEnvelope_Payload() {}

// ServerHello message
type ServerHello struct {
	SessionId        string `protobuf:"bytes,1,opt,name=session_id"`
	HeartbeatMs      uint32 `protobuf:"varint,2,opt,name=heartbeat_ms"`
	MaxDatagramBytes uint32 `protobuf:"varint,3,opt,name=max_datagram_bytes"`
	ServerTimeUnixMs int64  `protobuf:"varint,4,opt,name=server_time_unix_ms"`
}

func (*ServerHello) isEnvelope_Payload() {}

// SubscriptionMode enum
type SubscriptionMode int32

const (
	SubscriptionMode_RELIABLE_STREAM SubscriptionMode = 0
	SubscriptionMode_DATAGRAM        SubscriptionMode = 1
)

func (m SubscriptionMode) String() string {
	switch m {
	case SubscriptionMode_RELIABLE_STREAM:
		return "RELIABLE_STREAM"
	case SubscriptionMode_DATAGRAM:
		return "DATAGRAM"
	default:
		return "UNKNOWN"
	}
}

// Subscribe message
type Subscribe struct {
	Channel string           `protobuf:"bytes,1,opt,name=channel"`
	Mode    SubscriptionMode `protobuf:"varint,2,opt,name=mode"`
}

func (*Subscribe) isEnvelope_Payload() {}

// SubAck message
type SubAck struct {
	Channel   string           `protobuf:"bytes,1,opt,name=channel"`
	ChannelId uint32           `protobuf:"varint,2,opt,name=channel_id"`
	Mode      SubscriptionMode `protobuf:"varint,3,opt,name=mode"`
	StreamId  string           `protobuf:"bytes,4,opt,name=stream_id"`
}

func (*SubAck) isEnvelope_Payload() {}

// Unsubscribe message
type Unsubscribe struct {
	ChannelId uint32 `protobuf:"varint,1,opt,name=channel_id"`
}

func (*Unsubscribe) isEnvelope_Payload() {}

// Publish message
type Publish struct {
	ChannelId    uint32           `protobuf:"varint,1,opt,name=channel_id"`
	ContentType  string           `protobuf:"bytes,2,opt,name=content_type"`
	PayloadBytes []byte           `protobuf:"bytes,3,opt,name=payload_bytes"`
	PreferMode   SubscriptionMode `protobuf:"varint,4,opt,name=prefer_mode"`
}

func (*Publish) isEnvelope_Payload() {}

// Data message
type Data struct {
	ChannelId    uint32 `protobuf:"varint,1,opt,name=channel_id"`
	ContentType  string `protobuf:"bytes,2,opt,name=content_type"`
	PayloadBytes []byte `protobuf:"bytes,3,opt,name=payload_bytes"`
	Seq          uint64 `protobuf:"varint,4,opt,name=seq"`
	SentUnixMs   int64  `protobuf:"varint,5,opt,name=sent_unix_ms"`
}

func (*Data) isEnvelope_Payload() {}

// Error message
type Error struct {
	Code    string `protobuf:"bytes,1,opt,name=code"`
	Message string `protobuf:"bytes,2,opt,name=message"`
}

func (*Error) isEnvelope_Payload() {}

// Ping message
type Ping struct {
	UnixMs int64 `protobuf:"varint,1,opt,name=unix_ms"`
}

func (*Ping) isEnvelope_Payload() {}

// Pong message
type Pong struct {
	UnixMs int64 `protobuf:"varint,1,opt,name=unix_ms"`
}

func (*Pong) isEnvelope_Payload() {}

// Envelope wrapper types for oneof
type Envelope_ClientHello struct {
	ClientHello *ClientHello
}

func (*Envelope_ClientHello) isEnvelope_Payload() {}

type Envelope_ServerHello struct {
	ServerHello *ServerHello
}

func (*Envelope_ServerHello) isEnvelope_Payload() {}

type Envelope_Subscribe struct {
	Subscribe *Subscribe
}

func (*Envelope_Subscribe) isEnvelope_Payload() {}

type Envelope_SubAck struct {
	SubAck *SubAck
}

func (*Envelope_SubAck) isEnvelope_Payload() {}

type Envelope_Unsubscribe struct {
	Unsubscribe *Unsubscribe
}

func (*Envelope_Unsubscribe) isEnvelope_Payload() {}

type Envelope_Publish struct {
	Publish *Publish
}

func (*Envelope_Publish) isEnvelope_Payload() {}

type Envelope_Data struct {
	Data *Data
}

func (*Envelope_Data) isEnvelope_Payload() {}

type Envelope_Error struct {
	Error *Error
}

func (*Envelope_Error) isEnvelope_Payload() {}

type Envelope_Ping struct {
	Ping *Ping
}

func (*Envelope_Ping) isEnvelope_Payload() {}

type Envelope_Pong struct {
	Pong *Pong
}

func (*Envelope_Pong) isEnvelope_Payload() {}

// ProtoMessage implementation for Envelope
func (m *Envelope) Reset()         { *m = Envelope{} }
func (m *Envelope) String() string { return proto.CompactTextString(m) }
func (*Envelope) ProtoMessage()   {}

