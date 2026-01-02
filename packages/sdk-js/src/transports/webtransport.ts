import type { Transport } from './base';
import type { H3ChannelsOptions } from '../client';
import { SubscriptionMode, type Envelope } from '@h3channels/protocol';

export class WebTransportTransport implements Transport {
  private session: WebTransport | null = null;
  private controlStream: ReadableWritablePair<Uint8Array, Uint8Array> | null = null;
  private messageCallbacks: Set<(envelope: Envelope) => void> = new Set();
  private channelIdPromises: Map<string, Promise<number>> = new Map();

  constructor(private options: H3ChannelsOptions) {}

  async connect(): Promise<void> {
    const url = new URL(this.options.url);
    url.pathname = '/wt';
    if (this.options.token) {
      url.searchParams.set('token', this.options.token);
    }

    this.session = new WebTransport(url.toString());

    await this.session.ready;

    // Open control stream
    this.controlStream = this.session.createBidirectionalStream();

    // Send ClientHello
    const clientHello: Envelope = {
      payload: {
        clientHello: {
          protocolVersion: '1',
          clientId: this.options.clientId,
          authToken: this.options.token,
          capabilities: ['datagrams', 'streams'],
        },
      },
    };

    await this.sendEnvelope(clientHello);

    // Read ServerHello
    const serverHello = await this.receiveEnvelope();
    if (!serverHello.payload?.serverHello) {
      throw new Error('Expected ServerHello');
    }

    // Start reading messages
    this.startReading();
  }

  async disconnect(): Promise<void> {
    if (this.controlStream) {
      this.controlStream.writable.close();
      this.controlStream.readable.cancel();
      this.controlStream = null;
    }

    if (this.session) {
      this.session.close();
      this.session = null;
    }
  }

  async subscribe(channel: string, mode: SubscriptionMode): Promise<number> {
    // Check if already subscribing
    if (this.channelIdPromises.has(channel)) {
      return this.channelIdPromises.get(channel)!;
    }

    const promise = (async () => {
      const subscribe: Envelope = {
        payload: {
          subscribe: {
            channel,
            mode,
          },
        },
      };

      await this.sendEnvelope(subscribe);

      // Wait for SubAck
      const subAck = await this.receiveEnvelope();
      if (!subAck.payload?.subAck) {
        throw new Error('Expected SubAck');
      }

      const channelId = subAck.payload.subAck.channelId;
      this.channelIdPromises.delete(channel);
      return channelId;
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

  private async sendEnvelope(envelope: Envelope): Promise<void> {
    if (!this.controlStream) {
      throw new Error('Not connected');
    }

    // Serialize envelope (simplified - would use protobuf in real implementation)
    const writer = this.controlStream.writable.getWriter();
    const data = this.serializeEnvelope(envelope);
    
    // Write length prefix (uvarint)
    await this.writeUvarint(writer, data.length);
    await writer.write(data);
    writer.releaseLock();
  }

  private async receiveEnvelope(): Promise<Envelope> {
    if (!this.controlStream) {
      throw new Error('Not connected');
    }

    const reader = this.controlStream.readable.getReader();
    const length = await this.readUvarint(reader);
    const { value } = await reader.read();
    reader.releaseLock();

    if (!value || value.length < length) {
      throw new Error('Incomplete message');
    }

    return this.deserializeEnvelope(value.slice(0, length));
  }

  private startReading(): void {
    if (!this.controlStream) {
      return;
    }

    const reader = this.controlStream.readable.getReader();

    (async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          // Parse envelope and notify callbacks
          const envelope = this.deserializeEnvelope(value);
          this.messageCallbacks.forEach((cb) => cb(envelope));
        }
      } catch (err) {
        // Error reading from control stream
      } finally {
        reader.releaseLock();
      }
    })();
  }

  private serializeEnvelope(envelope: Envelope): Uint8Array {
    // Placeholder - would use protobuf serialization
    return new Uint8Array(0);
  }

  private deserializeEnvelope(data: Uint8Array): Envelope {
    // Placeholder - would use protobuf deserialization
    return { payload: {} };
  }

  private async writeUvarint(writer: WritableStreamDefaultWriter<Uint8Array>, value: number): Promise<void> {
    const bytes: number[] = [];
    while (value >= 0x80) {
      bytes.push((value & 0x7f) | 0x80);
      value >>>= 7;
    }
    bytes.push(value & 0x7f);
    await writer.write(new Uint8Array(bytes));
  }

  private async readUvarint(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<number> {
    let result = 0;
    let shift = 0;
    while (shift < 64) {
      const { value, done } = await reader.read();
      if (done) {
        throw new Error('Unexpected EOF');
      }
      const byte = value[0];
      result |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) {
        return result;
      }
      shift += 7;
    }
    throw new Error('Invalid uvarint');
  }
}

