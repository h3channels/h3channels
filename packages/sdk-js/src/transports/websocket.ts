import type { Transport } from './base';
import type { H3ChannelsOptions } from '../client';
import { SubscriptionMode, type Envelope } from '@h3channels/protocol';

// WebSocket implementation for Node.js
let WebSocketImpl: typeof WebSocket;
if (typeof WebSocket !== 'undefined') {
  WebSocketImpl = WebSocket;
} else {
  // Node.js environment
  try {
    const ws = require('ws');
    WebSocketImpl = ws as typeof WebSocket;
  } catch {
    throw new Error('WebSocket not available. Install "ws" package for Node.js support.');
  }
}

export class WebSocketTransport implements Transport {
  private ws: WebSocket | null = null;
  private messageCallbacks: Set<(envelope: Envelope) => void> = new Set();
  private channelIdPromises: Map<string, Promise<number>> = new Map();
  private messageQueue: Envelope[] = [];
  private connected = false;

  constructor(private options: H3ChannelsOptions) {}

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const url = new URL(this.options.url);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      url.pathname = '/ws';
      if (this.options.token) {
        url.searchParams.set('token', this.options.token);
      }

      this.ws = new WebSocketImpl(url.toString());

      this.ws.binaryType = 'arraybuffer';

      this.ws.onopen = () => {
        this.connected = true;
        this.sendClientHello();
        resolve();
      };

      this.ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          const data = new Uint8Array(event.data);
          const envelope = this.deserializeEnvelope(data);
          this.messageCallbacks.forEach((cb) => cb(envelope));
        }
      };

      this.ws.onerror = (error) => {
        reject(error);
      };

      this.ws.onclose = () => {
        this.connected = false;
      };
    });
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }

  async subscribe(channel: string, mode: SubscriptionMode): Promise<number> {
    if (this.channelIdPromises.has(channel)) {
      return this.channelIdPromises.get(channel)!;
    }

    const promise = (async () => {
      // WebSocket always uses reliable mode
      const subscribe: Envelope = {
        payload: {
          subscribe: {
            channel,
            mode: SubscriptionMode.RELIABLE_STREAM, // Degrade to reliable
          },
        },
      };

      await this.sendEnvelope(subscribe);

      // Wait for SubAck (would need proper message handling)
      return 0; // Placeholder
    })();

    this.channelIdPromises.set(channel, promise);
    return promise;
  }

  async unsubscribe(channelId: number): Promise<void> {
    const unsubscribe: Envelope = {
      payload: {
        unsubscribe: {
          channelId,
        },
      },
    };

    await this.sendEnvelope(unsubscribe);
  }

  async publish(
    channelId: number,
    payload: Uint8Array,
    contentType: string,
    preferMode?: SubscriptionMode
  ): Promise<void> {
    const publish: Envelope = {
      payload: {
        publish: {
          channelId,
          contentType,
          payloadBytes: payload,
          preferMode,
        },
      },
    };

    await this.sendEnvelope(publish);
  }

  onMessage(callback: (envelope: Envelope) => void): void {
    this.messageCallbacks.add(callback);
  }

  private sendClientHello(): void {
    const clientHello: Envelope = {
      payload: {
        clientHello: {
          protocolVersion: '1',
          clientId: this.options.clientId,
          authToken: this.options.token,
          capabilities: ['streams'], // WebSocket doesn't support datagrams
        },
      },
    };

    this.sendEnvelope(clientHello);
  }

  private async sendEnvelope(envelope: Envelope): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocketImpl.OPEN) {
      throw new Error('WebSocket not connected');
    }

    const data = this.serializeEnvelope(envelope);
    const lengthBytes = this.encodeUvarint(data.length);
    const message = new Uint8Array(lengthBytes.length + data.length);
    message.set(lengthBytes, 0);
    message.set(data, lengthBytes.length);

    this.ws.send(message.buffer);
  }

  private serializeEnvelope(envelope: Envelope): Uint8Array {
    // Placeholder - would use protobuf serialization
    return new Uint8Array(0);
  }

  private deserializeEnvelope(data: Uint8Array): Envelope {
    // Placeholder - would use protobuf deserialization
    return { payload: {} };
  }

  private encodeUvarint(value: number): Uint8Array {
    const bytes: number[] = [];
    while (value >= 0x80) {
      bytes.push((value & 0x7f) | 0x80);
      value >>>= 7;
    }
    bytes.push(value & 0x7f);
    return new Uint8Array(bytes);
  }
}

