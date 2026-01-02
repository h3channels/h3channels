'use client';

import { useState, useEffect } from 'react';
import { H3ChannelsClient, SubscriptionMode, type Message } from '@h3channels/sdk';

export default function Home() {
  const [client, setClient] = useState<H3ChannelsClient | null>(null);
  const [state, setState] = useState<string>('disconnected');
  const [prices, setPrices] = useState<any[]>([]);
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const [chat, setChat] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chaosMode, setChaosMode] = useState(0);
  const [pricesSub, setPricesSub] = useState<any>(null);
  const [telemetrySub, setTelemetrySub] = useState<any>(null);
  const [chatSub, setChatSub] = useState<any>(null);

  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://localhost:8443';
  const token = process.env.NEXT_PUBLIC_TOKEN || 'devtoken';

  useEffect(() => {
    return () => {
      if (client) {
        client.disconnect();
      }
    };
  }, [client]);

  const connect = async () => {
    try {
      const c = new H3ChannelsClient({
        url: serverUrl,
        token,
        prefer: 'webtransport',
        fallback: true,
      });

      c.on('state', (s) => {
        setState(s);
      });

      await c.connect();
      setClient(c);
    } catch (err) {
      console.error('Failed to connect', err);
      alert('Failed to connect: ' + err);
    }
  };

  const disconnect = async () => {
    if (client) {
      await client.disconnect();
      setClient(null);
      setPricesSub(null);
      setTelemetrySub(null);
      setChatSub(null);
    }
  };

  const subscribePrices = async () => {
    if (!client) return;

    try {
      const sub = await client.subscribe('prices:SOL/USDC', { mode: SubscriptionMode.DATAGRAM });
      sub.onMessage((msg: Message) => {
        if (Math.random() * 100 > chaosMode) {
          setPrices((prev) => [msg, ...prev].slice(0, 50));
        }
      });
      setPricesSub(sub);
    } catch (err) {
      console.error('Failed to subscribe to prices', err);
    }
  };

  const unsubscribePrices = async () => {
    if (pricesSub) {
      await pricesSub.unsubscribe();
      setPricesSub(null);
    }
  };

  const subscribeTelemetry = async () => {
    if (!client) return;

    try {
      const sub = await client.subscribe('telemetry:system', { mode: SubscriptionMode.DATAGRAM });
      sub.onMessage((msg: Message) => {
        if (Math.random() * 100 > chaosMode) {
          setTelemetry((prev) => [msg, ...prev].slice(0, 50));
        }
      });
      setTelemetrySub(sub);
    } catch (err) {
      console.error('Failed to subscribe to telemetry', err);
    }
  };

  const unsubscribeTelemetry = async () => {
    if (telemetrySub) {
      await telemetrySub.unsubscribe();
      setTelemetrySub(null);
    }
  };

  const subscribeChat = async () => {
    if (!client) return;

    try {
      const sub = await client.subscribe('chat:room:1', { mode: SubscriptionMode.RELIABLE_STREAM });
      sub.onMessage((msg: Message) => {
        if (Math.random() * 100 > chaosMode) {
          setChat((prev) => [msg, ...prev].slice(0, 100));
        }
      });
      setChatSub(sub);
    } catch (err) {
      console.error('Failed to subscribe to chat', err);
    }
  };

  const unsubscribeChat = async () => {
    if (chatSub) {
      await chatSub.unsubscribe();
      setChatSub(null);
    }
  };

  const publishChat = async () => {
    if (!client || !chatInput.trim()) return;

    try {
      await client.publish('chat:room:1', { text: chatInput, user: 'demo-user', timestamp: Date.now() });
      setChatInput('');
    } catch (err) {
      console.error('Failed to publish', err);
    }
  };

  const broadcastTick = async () => {
    if (!client) return;

    try {
      await client.publish('prices:SOL/USDC', {
        price: Math.random() * 100 + 50,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error('Failed to broadcast tick', err);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>H3Channels Demo</h1>

      <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Connection</h2>
        <p>State: <strong>{state}</strong></p>
        <p>Server: {serverUrl}</p>
        {!client ? (
          <button onClick={connect} style={{ padding: '0.5rem 1rem', marginRight: '0.5rem' }}>
            Connect
          </button>
        ) : (
          <button onClick={disconnect} style={{ padding: '0.5rem 1rem' }}>
            Disconnect
          </button>
        )}
      </div>

      <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Chaos Mode</h2>
        <p>Drop {chaosMode}% of messages (client-side simulation)</p>
        <input
          type="range"
          min="0"
          max="90"
          value={chaosMode}
          onChange={(e) => setChaosMode(Number(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#fff', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h3>Prices Feed (Datagram)</h3>
          {!pricesSub ? (
            <button onClick={subscribePrices} disabled={!client} style={{ padding: '0.5rem 1rem' }}>
              Subscribe
            </button>
          ) : (
            <button onClick={unsubscribePrices} style={{ padding: '0.5rem 1rem' }}>
              Unsubscribe
            </button>
          )}
          <div style={{ maxHeight: '300px', overflowY: 'auto', marginTop: '1rem' }}>
            {prices.map((msg, i) => (
              <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #eee', fontSize: '0.9rem' }}>
                <pre>{JSON.stringify(msg.data, null, 2)}</pre>
                <small>Seq: {msg.seq}</small>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '1rem', background: '#fff', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h3>Telemetry Feed (Datagram)</h3>
          {!telemetrySub ? (
            <button onClick={subscribeTelemetry} disabled={!client} style={{ padding: '0.5rem 1rem' }}>
              Subscribe
            </button>
          ) : (
            <button onClick={unsubscribeTelemetry} style={{ padding: '0.5rem 1rem' }}>
              Unsubscribe
            </button>
          )}
          <div style={{ maxHeight: '300px', overflowY: 'auto', marginTop: '1rem' }}>
            {telemetry.map((msg, i) => (
              <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #eee', fontSize: '0.9rem' }}>
                <pre>{JSON.stringify(msg.data, null, 2)}</pre>
                <small>Seq: {msg.seq}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '1rem', background: '#fff', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Chat Room (Reliable Stream)</h3>
        {!chatSub ? (
          <button onClick={subscribeChat} disabled={!client} style={{ padding: '0.5rem 1rem', marginBottom: '1rem' }}>
            Subscribe
          </button>
        ) : (
          <button onClick={unsubscribeChat} style={{ padding: '0.5rem 1rem', marginBottom: '1rem' }}>
            Unsubscribe
          </button>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && publishChat()}
            placeholder="Type a message..."
            style={{ flex: 1, padding: '0.5rem' }}
          />
          <button onClick={publishChat} disabled={!client || !chatSub} style={{ padding: '0.5rem 1rem' }}>
            Send
          </button>
          <button onClick={broadcastTick} disabled={!client} style={{ padding: '0.5rem 1rem' }}>
            Broadcast Tick
          </button>
        </div>

        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {chat.map((msg, i) => (
            <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #eee' }}>
              <strong>{msg.data?.user || 'unknown'}:</strong> {msg.data?.text}
              <br />
              <small>Seq: {msg.seq} | {new Date(msg.sentUnixMs).toLocaleTimeString()}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

