import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/Badge';

export const metadata = {
  title: 'Changelog - H3Channels',
  description: 'Latest updates and changes to H3Channels',
};

export default function ChangelogPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-fg">Changelog</h1>
        <p className="mt-4 text-lg text-muted">
          Latest updates, new features, and bug fixes for H3Channels.
        </p>

        <div className="mt-12 space-y-12">
          {/* v0.1.0 */}
          <div className="border-l-2 border-brand pl-6">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-fg">v0.1.0</h2>
              <Badge variant="new">Initial Release</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">1 Jan 2026</p>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-fg">Features</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
                  <li>HTTP/3 and WebTransport support for low-latency realtime messaging</li>
                  <li>Automatic WebSocket fallback when WebTransport is unavailable</li>
                  <li>Dual delivery modes: reliable streams and unreliable datagrams</li>
                  <li>Token-based authentication with JWT support</li>
                  <li>Per-connection rate limiting with token bucket algorithm</li>
                  <li>Redis pub/sub adapter for horizontal scaling</li>
                  <li>In-memory adapter for single-instance deployments</li>
                  <li>Prometheus metrics at /metrics endpoint</li>
                  <li>Graceful shutdown with configurable timeout</li>
                  <li>TypeScript SDK for browser and Node.js</li>
                  <li>Auto-reconnect with exponential backoff</li>
                  <li>Client-side freshness tracking for datagrams</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-fg">Server</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
                  <li>Go 1.22+ server with quic-go and webtransport-go</li>
                  <li>Protocol Buffers for message serialization</li>
                  <li>Length-prefixed framing for reliable streams</li>
                  <li>Channel IDs using xxhash32 for stable hashing</li>
                  <li>Backpressure handling with bounded queues</li>
                  <li>Health endpoints: /healthz and /readyz</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-fg">Client SDK</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
                  <li>Strong TypeScript types throughout</li>
                  <li>Automatic transport selection and fallback</li>
                  <li>Connection state events</li>
                  <li>JSON payload parsing when content-type is application/json</li>
                  <li>ESM and CJS builds with tsup</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-fg">Infrastructure</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
                  <li>Docker Compose with Redis, Prometheus, and Grafana</li>
                  <li>GitHub Actions CI pipeline</li>
                  <li>Next.js demo application</li>
                  <li>Comprehensive documentation</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Future */}
          <div className="border-l-2 border-border pl-6">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-muted">Future</h2>
              <Badge variant="rfc">Planned</Badge>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-fg">Roadmap</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
                <li>Message persistence and replay</li>
                <li>Channel history and cursor-based pagination</li>
                <li>mTLS support for enhanced security</li>
                <li>RBAC and custom channel policies</li>
                <li>Multi-tenant mode with organization keys</li>
                <li>Message compression (gzip, brotli)</li>
                <li>Presence tracking (who&apos;s subscribed)</li>
                <li>Broadcast channels (one-to-many without Redis)</li>
                <li>GraphQL subscription bridge</li>
                <li>Managed cloud offering</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-md border border-border bg-surface p-6">
          <p className="text-sm text-muted">
            Follow development on{' '}
            <a
              href="https://github.com/h3channels/h3channels"
              className="text-brand hover:underline"
            >
              GitHub
            </a>{' '}
            or subscribe to{' '}
            <a href="https://github.com/h3channels/h3channels/releases" className="text-brand hover:underline">
              release notifications
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

