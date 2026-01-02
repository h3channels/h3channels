import { SubscriptionMode, type Envelope, type Data, type Error as ProtocolError } from '@h3channels/protocol';
import { WebTransportTransport } from './transports/webtransport';
import { WebSocketTransport } from './transports/websocket';
import { type Transport } from './transports/base';

export type H3ChannelsOptions = {
  url: string;
  token?: string;
  prefer?: 'webtransport' | 'websocket';
  fallback?: boolean;
  clientId?: string;
};

export type Message = {
  channelId: number;
  contentType: string;
  data: any; // parsed JSON or Uint8Array
  seq: number;
  sentUnixMs: number;
};

export type Subscription = {
  channel: string;
  channelId: number;
  mode: SubscriptionMode;
  onMessage: (callback: (msg: Message) => void) => void;
  unsubscribe: () => Promise<void>;
};

export type ClientState = 'connecting' | 'connected' | 'fallback' | 'reconnecting' | 'disconnected';

export class H3ChannelsClient {
  private transport: Transport | null = null;
  private state: ClientState = 'disconnected';
  private stateListeners: Set<(state: ClientState) => void> = new Set();
  private subscriptions: Map<number, Subscription> = new Map();
  private channelNameToId: Map<string, number> = new Map();
  private lastSeq: Map<number, number> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private options: H3ChannelsOptions) {}

  async connect(): Promise<void> {
    if (this.state === 'connected' || this.state === 'connecting') {
      return;
    }

    this.setState('connecting');

    try {
      // Try WebTransport first if preferred
      if (this.options.prefer !== 'websocket' && typeof WebTransport !== 'undefined') {
        try {
          this.transport = new WebTransportTransport(this.options);
          await this.transport.connect();
          this.setState('connected');
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          return;
        } catch (err) {
          // WebTransport failed, falling back to WebSocket
          if (!this.options.fallback) {
            throw err;
          }
        }
      }

      // Fallback to WebSocket
      this.transport = new WebSocketTransport(this.options);
      await this.transport.connect();
      this.setState('fallback');
      this.reconnectAttempts = 0;
      this.startHeartbeat();
    } catch (err) {
      this.setState('disconnected');
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.transport) {
      await this.transport.disconnect();
      this.transport = null;
    }

    this.setState('disconnected');
    this.subscriptions.clear();
    this.channelNameToId.clear();
    this.lastSeq.clear();
  }

  async subscribe(
    channel: string,
    options: { mode?: SubscriptionMode } = {}
  ): Promise<Subscription> {
    if (!this.transport) {
      throw new Error('Not connected');
    }

    const mode = options.mode ?? SubscriptionMode.DATAGRAM;
    const channelId = await this.transport.subscribe(channel, mode);

    const sub: Subscription = {
      channel,
      channelId,
      mode,
      onMessage: (callback: (msg: Message) => void) => {
        this.transport?.onMessage((envelope) => {
          if (envelope.payload?.data) {
            const data = envelope.payload.data;
            if (data.channelId === channelId) {
              // Check freshness for datagrams
              if (mode === SubscriptionMode.DATAGRAM) {
                const lastSeq = this.lastSeq.get(channelId) ?? 0;
                if (data.seq <= lastSeq) {
                  return; // Stale message
                }
                this.lastSeq.set(channelId, data.seq);
              }

              // Parse payload
              let parsedData: any;
              if (data.contentType === 'application/json') {
                try {
                  parsedData = JSON.parse(new TextDecoder().decode(data.payloadBytes));
                } catch {
                  parsedData = data.payloadBytes;
                }
              } else {
                parsedData = data.payloadBytes;
              }

              callback({
                channelId: data.channelId,
                contentType: data.contentType,
                data: parsedData,
                seq: data.seq,
                sentUnixMs: data.sentUnixMs,
              });
            }
          }
        });
      },
      unsubscribe: async () => {
        await this.transport?.unsubscribe(channelId);
        this.subscriptions.delete(channelId);
        this.channelNameToId.delete(channel);
      },
    };

    this.subscriptions.set(channelId, sub);
    this.channelNameToId.set(channel, channelId);

    return sub;
  }

  async publish(
    channel: string,
    data: any,
    options: { mode?: SubscriptionMode; contentType?: string } = {}
  ): Promise<void> {
    if (!this.transport) {
      throw new Error('Not connected');
    }

    let channelId = this.channelNameToId.get(channel);
    if (!channelId) {
      // Subscribe first to get channel ID
      const sub = await this.subscribe(channel, { mode: SubscriptionMode.DATAGRAM });
      channelId = sub.channelId;
      await sub.unsubscribe();
    }

    const contentType = options.contentType ?? 'application/json';
    let payloadBytes: Uint8Array;

    if (contentType === 'application/json') {
      payloadBytes = new TextEncoder().encode(JSON.stringify(data));
    } else if (data instanceof Uint8Array) {
      payloadBytes = data;
    } else {
      payloadBytes = new TextEncoder().encode(String(data));
    }

    await this.transport.publish(channelId, payloadBytes, contentType, options.mode);
  }

  on(event: 'state', callback: (state: ClientState) => void): void {
    if (event === 'state') {
      this.stateListeners.add(callback);
    }
  }

  off(event: 'state', callback: (state: ClientState) => void): void {
    if (event === 'state') {
      this.stateListeners.delete(callback);
    }
  }

  private setState(state: ClientState): void {
    if (this.state !== state) {
      this.state = state;
      this.stateListeners.forEach((cb) => cb(state));
    }
  }

  private startHeartbeat(): void {
    // Heartbeat implementation would go here
    // For now, just a placeholder
  }

  private async reconnect(): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.setState('disconnected');
      return;
    }

    this.setState('reconnecting');
    this.reconnectAttempts++;

    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000);
    const jitter = Math.random() * 1000;

    await new Promise((resolve) => {
      this.reconnectTimer = setTimeout(resolve, delay + jitter);
    });

    try {
      await this.connect();
      // Resubscribe to all channels
      for (const [channelId, sub] of this.subscriptions) {
        await this.transport?.subscribe(sub.channel, sub.mode);
      }
    } catch (err) {
      // Will retry on next attempt
    }
  }
}

// Static connect method
export async function connect(options: H3ChannelsOptions): Promise<H3ChannelsClient> {
  const client = new H3ChannelsClient(options);
  await client.connect();
  return client;
}

