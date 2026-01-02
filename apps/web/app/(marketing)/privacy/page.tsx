import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy - H3Channels',
  description: 'Privacy policy for H3Channels',
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-fg">Privacy Policy</h1>
        <p className="mt-4 text-lg text-muted">Last updated: 1 Jan 2026</p>

        <div className="mt-12 space-y-8 text-sm text-muted">
          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Overview</h2>
            <p>
              H3Channels is an open-source realtime pub/sub protocol. This privacy policy explains
              how we handle data when you use H3Channels services, including our website and
              documentation.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Self-Hosted Deployments</h2>
            <p>
              If you self-host H3Channels, you control all data. We do not collect, store, or
              process any data from self-hosted instances. All messages, connections, and metadata
              remain on your infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Website and Documentation</h2>
            <p>
              When you visit our website or documentation, we may collect:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
              <li>Basic usage analytics (if enabled) to understand how the site is used</li>
              <li>Error logs to improve site reliability</li>
              <li>No personal information unless you explicitly provide it</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Cookies</h2>
            <p>
              We do not use cookies for tracking. Any cookies used are for essential site
              functionality only (e.g., session management if you sign in).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Third-Party Services</h2>
            <p>
              Our website may use third-party services for analytics or hosting. These services
              have their own privacy policies. We do not share personal information with third
              parties except as necessary to operate the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Data Security</h2>
            <p>
              We take reasonable measures to protect any data we collect. However, no method of
              transmission over the internet is 100% secure. For self-hosted deployments, you are
              responsible for securing your own infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Your Rights</h2>
            <p>
              You have the right to:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
              <li>Access any personal data we hold about you</li>
              <li>Request deletion of your personal data</li>
              <li>Opt out of analytics or tracking (if enabled)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. Changes will be posted on this
              page with an updated &quot;Last updated&quot; date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-fg mb-4">Contact</h2>
            <p>
              If you have questions about this privacy policy, please contact us at{' '}
              <a href="mailto:privacy@h3channels.dev" className="text-brand hover:underline">
                privacy@h3channels.dev
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

