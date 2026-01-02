import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Pricing - H3Channels',
  description: 'Simple, transparent pricing for H3Channels',
};

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-lg text-muted">
            H3Channels is open source. Self-host for free or use our managed cloud.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {/* Self-Hosted */}
          <div className="rounded-lg border border-border bg-white p-8">
            <h2 className="text-2xl font-bold text-fg">Self-Hosted</h2>
            <p className="mt-2 text-4xl font-bold text-fg">
              $0<span className="text-lg font-normal text-muted">/month</span>
            </p>
            <p className="mt-4 text-sm text-muted">Deploy on your own infrastructure</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Unlimited connections</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Unlimited messages</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Community support</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>MIT License</span>
              </li>
            </ul>
            <a
              href="https://github.com/h3channels/h3channels"
              className="mt-8 block w-full rounded-md border border-border bg-white py-2 text-center text-sm font-medium text-fg hover:bg-surface"
            >
              View on GitHub
            </a>
          </div>

          {/* Cloud */}
          <div className="relative rounded-lg border-2 border-brand bg-white p-8">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
              Coming Soon
            </div>
            <h2 className="text-2xl font-bold text-fg">Cloud</h2>
            <p className="mt-2 text-4xl font-bold text-fg">
              $49<span className="text-lg font-normal text-muted">/month</span>
            </p>
            <p className="mt-4 text-sm text-muted">Managed hosting with zero ops</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>10,000 concurrent connections</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>100M messages/month</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Auto-scaling</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Email support</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>99.9% uptime SLA</span>
              </li>
            </ul>
            <button
              disabled
              className="mt-8 w-full rounded-md bg-brand py-2 text-sm font-medium text-white opacity-50"
            >
              Notify Me
            </button>
          </div>

          {/* Enterprise */}
          <div className="rounded-lg border border-border bg-white p-8">
            <h2 className="text-2xl font-bold text-fg">Enterprise</h2>
            <p className="mt-2 text-4xl font-bold text-fg">Custom</p>
            <p className="mt-4 text-sm text-muted">For teams with specific needs</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Unlimited everything</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Private deployment</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Priority support</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Custom SLA</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-brand"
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
                <span>Dedicated support engineer</span>
              </li>
            </ul>
            <a
              href="mailto:enterprise@h3channels.dev"
              className="mt-8 block w-full rounded-md border border-border bg-white py-2 text-center text-sm font-medium text-fg hover:bg-surface"
            >
              Contact Sales
            </a>
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-sm text-muted">
            All plans include access to the full feature set. Cloud and Enterprise plans are under
            development.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

