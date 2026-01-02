'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { SearchModal } from './SearchModal';

export function Header() {
  const pathname = usePathname();
  const isDocsPage = pathname?.startsWith('/docs');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky z-50 transition-all duration-300 ${
          scrolled
            ? 'shadow-lg backdrop-blur-md bg-white/95 border border-border/50'
            : 'shadow-sm backdrop-blur-sm bg-white/90 border border-border/30'
        } top-0 sm:top-4 rounded-none sm:rounded-2xl mx-0 sm:mx-4`}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-8">
          <div className="flex h-14 sm:h-16 items-center justify-between gap-2">
            {/* Logo */}
            <div className="flex items-center flex-shrink-0">
              <Link
                href="/"
                className="flex items-center transition-transform duration-200 hover:scale-105"
              >
                <Image
                  src="/logo_large.png"
                  alt="H3Channels"
                  width={180}
                  height={48}
                  className="h-7 sm:h-10 w-auto"
                  priority
                />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/docs/introduction"
                className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
              >
                Docs
              </Link>
              <Link
                href="/pricing"
                className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
              >
                Pricing
              </Link>
              <Link
                href="/security"
                className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
              >
                Security
              </Link>
              <Link
                href="/changelog"
                className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
              >
                Changelog
              </Link>
              <a
                href="https://github.com/h3channels/h3channels"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
              >
                GitHub
              </a>
            </nav>

            {/* Search & CTA */}
            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
              <button
                onClick={() => setSearchOpen(true)}
                className="hidden sm:flex items-center space-x-2 rounded-lg border border-border/50 bg-surface/50 backdrop-blur-sm px-3 py-1.5 text-sm text-muted transition-all duration-200 hover:border-brand/50 hover:bg-surface hover:shadow-sm"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <span className="hidden lg:inline">Search</span>
                <kbd className="hidden lg:inline-flex rounded border border-border/50 bg-white/50 px-1.5 py-0.5 text-xs font-mono">
                  ⌘K
                </kbd>
              </button>

              <button
                onClick={() => setSearchOpen(true)}
                className="sm:hidden rounded-lg border border-border/50 bg-surface/50 backdrop-blur-sm p-1.5 sm:p-2 text-muted transition-all duration-200 hover:border-brand/50 hover:bg-surface"
                aria-label="Search"
              >
                <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>

              <Link
                href="/docs/getting-started"
                className="rounded-lg bg-brand px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white transition-all duration-200 hover:bg-brand-dark hover:shadow-md hover:scale-105 whitespace-nowrap"
              >
                <span className="hidden min-[375px]:inline">Get Started</span>
                <span className="min-[375px]:hidden">Start</span>
              </Link>

              {/* Mobile Menu Button - Hidden on docs pages */}
              {!isDocsPage && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden rounded-lg border border-border/50 bg-surface/50 backdrop-blur-sm p-1.5 sm:p-2 text-fg transition-all duration-200 hover:border-brand/50 hover:bg-surface"
                  aria-label="Menu"
                >
                  {mobileMenuOpen ? (
                    <svg
                      className="h-4 w-4 sm:h-5 sm:w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-4 w-4 sm:h-5 sm:w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16M4 18h16"
                      />
                    </svg>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border/50 mt-2 pt-4 pb-4 animate-in slide-in-from-top-2 duration-200">
              <nav className="flex flex-col space-y-2">
                <Link
                  href="/docs/introduction"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
                >
                  Docs
                </Link>
                <Link
                  href="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
                >
                  Pricing
                </Link>
                <Link
                  href="/security"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
                >
                  Security
                </Link>
                <Link
                  href="/changelog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
                >
                  Changelog
                </Link>
                <a
                  href="https://github.com/h3channels/h3channels"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-fg rounded-lg transition-all duration-200 hover:text-brand hover:bg-surface/50"
                >
                  GitHub
                </a>
              </nav>
            </div>
          )}
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

