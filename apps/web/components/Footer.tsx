import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <h3 className="text-sm font-semibold text-fg">Documentation</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/docs/introduction" className="text-sm text-muted hover:text-brand">
                  Introduction
                </Link>
              </li>
              <li>
                <Link href="/docs/getting-started" className="text-sm text-muted hover:text-brand">
                  Getting Started
                </Link>
              </li>
              <li>
                <Link href="/docs/protocol" className="text-sm text-muted hover:text-brand">
                  Protocol
                </Link>
              </li>
              <li>
                <Link href="/docs/sdk-js" className="text-sm text-muted hover:text-brand">
                  SDK Reference
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-fg">Resources</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/pricing" className="text-sm text-muted hover:text-brand">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/security" className="text-sm text-muted hover:text-brand">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="text-sm text-muted hover:text-brand">
                  Changelog
                </Link>
              </li>
              <li>
                <a
                  href="/status"
                  className="text-sm text-muted hover:text-brand"
                >
                  Status
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-fg">Community</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href="https://github.com/h3channels/h3channels"
                  className="text-sm text-muted hover:text-brand"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/h3channels"
                  className="text-sm text-muted hover:text-brand"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X (Twitter)
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/h3channels/h3channels/discussions"
                  className="text-sm text-muted hover:text-brand"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Discussions
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/h3channels/h3channels/issues"
                  className="text-sm text-muted hover:text-brand"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Issues
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-fg">Legal</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href="https://github.com/h3channels/h3channels/blob/main/LICENSE"
                  className="text-sm text-muted hover:text-brand"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  License (MIT)
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  className="text-sm text-muted hover:text-brand"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col items-center sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div className="flex-shrink-0">
                <Image
                  src="/logo_large.png"
                  alt="H3Channels"
                  width={180}
                  height={48}
                  className="h-8 w-auto object-contain"
                  style={{ maxWidth: '180px' }}
                />
              </div>
              <p className="text-sm text-muted text-center sm:text-left">
                © {new Date().getFullYear()} H3Channels. Open source under MIT License.
              </p>
            </div>
            <div className="flex items-center justify-center sm:justify-end space-x-4">
              <a
                href="https://www.npmjs.com/org/h3channels"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted hover:text-brand transition-colors"
                aria-label="npm"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0H1.763zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.13V5.323z" />
                </svg>
              </a>
              <div
                className="text-muted"
                aria-label="Go"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.983 0a12.206 12.206 0 0 0-8.51 3.653A11.8 11.8 0 0 0 0 12.207 11.779 11.779 0 0 0 11.201 24c.328 0 .654-.095 1.061-.273a12.111 12.111 0 0 0 6.58-6.211c.138-.337-.009-.658-.254-.87a.647.647 0 0 0-.707-.098 13.061 13.061 0 0 1-6.846 2.118c-2.884 0-5.247-2.093-5.414-4.798h13.415a.79.79 0 0 0 .783-.91 12.284 12.284 0 0 0-1.065-3.617 6.875 6.875 0 0 1-.154-1.68c0-.621.085-1.219.262-1.787a.884.884 0 0 0-.519-1.116A12.25 12.25 0 0 0 11.983 0zM10.098 7.307h1.752a.63.63 0 0 1 .614.534 2.109 2.109 0 0 1 0 .82.48.48 0 0 1-.45.36H9.882a1.689 1.689 0 0 1-.588-.09 1.489 1.489 0 0 1-.42-.252 1.27 1.27 0 0 1-.243-.39 1.671 1.671 0 0 1 0-1.196 1.606 1.606 0 0 1 .588-.588 1.742 1.742 0 0 1 .921-.194z" />
                </svg>
              </div>
              <a
                href="https://x.com/h3channels"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted hover:text-brand transition-colors"
                aria-label="X (Twitter)"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://github.com/h3channels/h3channels"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted hover:text-brand transition-colors"
                aria-label="GitHub"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

