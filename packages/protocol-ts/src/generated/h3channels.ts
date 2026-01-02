// This file will be generated from protobuf
// Placeholder implementation

export enum SubscriptionMode {
  RELIABLE_STREAM = 0,
  DATAGRAM = 1,
}

export interface Envelope {
  payload?: {
    clientHello?: ClientHello;
    serverHello?: ServerHello;
    subscribe?: Subscribe;
    subAck?: SubAck;
    unsubscribe?: Unsubscribe;
    publish?: Publish;
    data?: Data;
    error?: Error;
    ping?: Ping;
    pong?: Pong;
  };
}

export interface ClientHello {
  protocolVersion: string;
  clientId?: string;
  authToken?: string;
  capabilities: string[];
}

export interface ServerHello {
  sessionId: string;
  heartbeatMs: number;
  maxDatagramBytes: number;
  serverTimeUnixMs: number;
}

export interface Subscribe {
  channel: string;
  mode: SubscriptionMode;
}

export interface SubAck {
  channel: string;
  channelId: number;
  mode: SubscriptionMode;
  streamId?: string;
}

export interface Unsubscribe {
  channelId: number;
}

export interface Publish {
  channelId: number;
  contentType?: string;
  payloadBytes: Uint8Array;
  preferMode?: SubscriptionMode;
}

export interface Data {
  channelId: number;
  contentType: string;
  payloadBytes: Uint8Array;
  seq: number;
  sentUnixMs: number;
}

export interface Error {
  code: string;
  message: string;
}

export interface Ping {
  unixMs: number;
}

export interface Pong {
  unixMs: number;
}

