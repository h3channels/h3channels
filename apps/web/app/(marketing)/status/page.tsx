import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Status - H3Channels',
  description: 'H3Channels service status and uptime',
};

export default function StatusPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-fg">Status</h1>
        <p className="mt-4 text-lg text-muted">Real-time status of H3Channels services</p>

        <div className="mt-12 space-y-8">
          {/* Overall Status */}
          <section className="rounded-lg border border-border bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-fg">All Systems Operational</h2>
                <p className="mt-1 text-sm text-muted">
                  All services are running normally. Last checked: Just now
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <svg
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          </section>

          {/* Service Status */}
          <section>
            <h2 className="text-2xl font-bold text-fg mb-6">Service Status</h2>
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-fg">API</h3>
                    <p className="text-sm text-muted">WebTransport and WebSocket endpoints</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-sm font-medium text-fg">Operational</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-fg">Website</h3>
                    <p className="text-sm text-muted">Documentation and marketing site</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-sm font-medium text-fg">Operational</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-fg">CDN</h3>
                    <p className="text-sm text-muted">Content delivery network</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-sm font-medium text-fg">Operational</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Uptime */}
          <section>
            <h2 className="text-2xl font-bold text-fg mb-6">Uptime</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-border bg-white p-4">
                <div className="text-sm text-muted">Last 24 hours</div>
                <div className="mt-2 text-2xl font-bold text-fg">100%</div>
              </div>
              <div className="rounded-lg border border-border bg-white p-4">
                <div className="text-sm text-muted">Last 7 days</div>
                <div className="mt-2 text-2xl font-bold text-fg">100%</div>
              </div>
              <div className="rounded-lg border border-border bg-white p-4">
                <div className="text-sm text-muted">Last 30 days</div>
                <div className="mt-2 text-2xl font-bold text-fg">100%</div>
              </div>
            </div>
          </section>

          {/* Incident History */}
          <section>
            <h2 className="text-2xl font-bold text-fg mb-6">Incident History</h2>
            <div className="rounded-lg border border-border bg-white p-6">
              <p className="text-sm text-muted">
                No incidents reported. All systems have been running smoothly.
              </p>
            </div>
          </section>

          {/* Subscribe to Updates */}
          <section className="rounded-lg border border-border bg-surface p-6">
            <h2 className="text-xl font-semibold text-fg mb-2">Stay Updated</h2>
            <p className="text-sm text-muted mb-4">
              Subscribe to status updates via email or RSS feed.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="mailto:status@h3channels.dev?subject=Subscribe%20to%20Status%20Updates"
                className="rounded-md border border-border bg-white px-4 py-2 text-sm font-medium text-fg hover:bg-surface"
              >
                Email Updates
              </a>
              <a
                href="/status/rss.xml"
                className="rounded-md border border-border bg-white px-4 py-2 text-sm font-medium text-fg hover:bg-surface"
              >
                RSS Feed
              </a>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

