import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Security - H3Channels',
  description: 'Security practices and features in H3Channels',
};

export default function SecurityPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-fg">Security</h1>
        <p className="mt-4 text-lg text-muted">
          H3Channels is designed with security as a priority. Here&apos;s how we protect your data and
          infrastructure.
        </p>

        <div className="mt-12 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-fg">Transport Security</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                <strong className="text-fg">TLS Required:</strong> WebTransport requires TLS 1.3.
                All connections are encrypted end-to-end. Self-signed certificates work for
                development; use Let&apos;s Encrypt for production.
              </p>
              <p>
                <strong className="text-fg">UDP/443:</strong> QUIC runs over UDP port 443.
                Firewalls that block UDP will trigger automatic WebSocket fallback, which runs over
                TCP with TLS.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Authentication</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                <strong className="text-fg">Token-Based Auth:</strong> Clients authenticate with a
                token passed in the connection query string. Tokens can be simple shared secrets
                (dev mode) or JWT with HS256 signing.
              </p>
              <p>
                <strong className="text-fg">JWT Support:</strong> Enable JWT authentication by
                setting <code>AUTH_JWT_ENABLED=true</code> and providing a secret. The server
                validates tokens and extracts user IDs from the <code>sub</code> or{' '}
                <code>user_id</code> claim.
              </p>
              <p>
                <strong className="text-fg">Anonymous Access:</strong> If{' '}
                <code>AUTH_ALLOW_PUBLIC=true</code>, unauthenticated clients can subscribe to
                public channels but cannot publish. Disable this in production if all channels are
                private.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Authorization</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                <strong className="text-fg">Channel Permissions:</strong> The auth provider checks
                both subscribe and publish permissions. By default, authenticated users can access
                all channels. Public channels (prefixed with <code>public:</code>) are open to all
                when <code>AUTH_ALLOW_PUBLIC</code> is enabled.
              </p>
              <p>
                <strong className="text-fg">Custom Logic:</strong> Extend the{' '}
                <code>AuthProvider</code> interface to implement RBAC, ACLs, or integration with
                your existing auth system.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Rate Limiting</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                <strong className="text-fg">Per-Connection Limits:</strong> Each connection has a
                token bucket rate limiter. Default is 10 publishes per second with a burst of 20.
                Clients exceeding limits receive a <code>RATE_LIMITED</code> error.
              </p>
              <p>
                <strong className="text-fg">Backpressure:</strong> For reliable streams, if a
                subscriber&apos;s queue fills up, they&apos;re disconnected with a <code>BACKPRESSURE</code>{' '}
                error. This prevents slow consumers from affecting others.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Origin Checks</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                <strong className="text-fg">WebSocket CORS:</strong> The WebSocket upgrader checks
                the <code>Origin</code> header. In the default implementation, all origins are
                allowed for development. Configure the <code>CheckOrigin</code> function to restrict
                origins in production.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Reporting Issues</h2>
            <div className="mt-4 space-y-4 text-sm text-muted">
              <p>
                If you discover a security vulnerability, please email{' '}
                <a href="mailto:security@h3channels.dev" className="text-brand hover:underline">
                  security@h3channels.dev
                </a>
                . Do not open a public issue. We&apos;ll respond within 48 hours.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg">Best Practices</h2>
            <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted">
              <li>Use TLS certificates from a trusted CA (Let&apos;s Encrypt) in production.</li>
              <li>Set strong JWT secrets and rotate them regularly.</li>
              <li>
                Disable <code>AUTH_ALLOW_PUBLIC</code> if all channels require authentication.
              </li>
              <li>Configure WebSocket origin checks to match your domain.</li>
              <li>Monitor rate limit metrics to detect abuse.</li>
              <li>Keep the server binary updated with the latest patches.</li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

