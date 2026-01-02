import type { Envelope, SubscriptionMode } from '@h3channels/protocol';

export interface Transport {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  subscribe(channel: string, mode: SubscriptionMode): Promise<number>;
  unsubscribe(channelId: number): Promise<void>;
  publish(channelId: number, payload: Uint8Array, contentType: string, preferMode?: SubscriptionMode): Promise<void>;
  onMessage(callback: (envelope: Envelope) => void): void;
}

