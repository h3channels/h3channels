import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CodeBlock } from '@/components/CodeBlock';
import { Hero } from '@/components/Hero';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <Hero />

        {/* Install */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                Install
              </h2>
              <div className="mt-4 space-y-3">
                <CodeBlock code="pnpm add @h3channels/sdk" language="bash" />
                <CodeBlock code="pnpm add @h3channels/protocol" language="bash" />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-border bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand/10">
                  <svg
                    className="h-6 w-6 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Streams for truth</h3>
                <p className="mt-2 text-sm text-muted">
                  Reliable ordered delivery over QUIC streams. Critical messages arrive intact, in
                  order, with backpressure control.
                </p>
              </div>

              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand/10">
                  <svg
                    className="h-6 w-6 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Datagrams for speed</h3>
                <p className="mt-2 text-sm text-muted">
                  Unreliable fast delivery for price feeds and telemetry. Client-side freshness
                  tracking drops stale updates automatically.
                </p>
              </div>

              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand/10">
                  <svg
                    className="h-6 w-6 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">WebSocket fallback</h3>
                <p className="mt-2 text-sm text-muted">
                  UDP blocked? No problem. SDK detects unavailable WebTransport and falls back to
                  WebSocket with the same API.
                </p>
              </div>

              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand/10">
                  <svg
                    className="h-6 w-6 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Observability</h3>
                <p className="mt-2 text-sm text-muted">
                  Built-in Prometheus metrics, structured logs, and OpenTelemetry hooks. Know
                  what&apos;s happening in production.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-fg">Built for demanding workloads</h2>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <div className="rounded-md border border-border bg-white p-6">
                <h3 className="text-lg font-semibold text-fg">DeFi price feeds</h3>
                <p className="mt-2 text-sm text-muted">
                  Tick-by-tick updates for trading interfaces. Datagrams deliver price changes in
                  microseconds. Sequence numbers prevent showing stale quotes.
                </p>
              </div>

              <div className="rounded-md border border-border bg-white p-6">
                <h3 className="text-lg font-semibold text-fg">Live dashboards</h3>
                <p className="mt-2 text-sm text-muted">
                  System telemetry, analytics, and monitoring. Subscribe to thousands of metric
                  channels. Redis backend scales horizontally.
                </p>
              </div>

              <div className="rounded-md border border-border bg-white p-6">
                <h3 className="text-lg font-semibold text-fg">Multiplayer state</h3>
                <p className="mt-2 text-sm text-muted">
                  Sync game state, collaborative editors, or real-time maps. Reliable streams
                  guarantee state mutations arrive in order.
                </p>
              </div>

              <div className="rounded-md border border-border bg-white p-6">
                <h3 className="text-lg font-semibold text-fg">Notifications</h3>
                <p className="mt-2 text-sm text-muted">
                  Push alerts, chat messages, and user events. Rate limiting and backpressure keep
                  your system stable under load.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="border-b border-border bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-fg">How it works</h2>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white font-bold">
                  1
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Connect</h3>
                <p className="mt-2 text-sm text-muted">
                  Client attempts WebTransport over QUIC. Falls back to WebSocket if UDP is blocked
                  or unavailable.
                </p>
              </div>

              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white font-bold">
                  2
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Subscribe</h3>
                <p className="mt-2 text-sm text-muted">
                  Send a subscription request. Server opens a dedicated stream or enables datagram
                  delivery based on your chosen mode.
                </p>
              </div>

              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white font-bold">
                  3
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">Receive</h3>
                <p className="mt-2 text-sm text-muted">
                  Messages arrive with sequence numbers. SDK handles reconnect, resubscribe, and
                  stale message filtering automatically.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-fg">Ready to ship?</h2>
              <p className="mt-4 text-lg text-muted">
                Install the SDK and connect to your first channel in under five minutes.
              </p>
              <div className="mt-8">
                <Link
                  href="/docs/getting-started"
                  className="rounded-md bg-brand px-8 py-3 text-base font-medium text-white hover:bg-brand-dark"
                >
                  View Quick Start
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

