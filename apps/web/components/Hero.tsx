'use client';

import Link from 'next/link';
import { HeroBackground } from './HeroBackground';

export function Hero() {
  return (
    <section className="relative min-h-[80vh] sm:min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-border">
      {/* Animated Background */}
      <HeroBackground />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 w-full">
        <div className="mx-auto max-w-4xl">
          {/* Headline */}
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl text-center lg:text-left">
            Lightning-fast realtime data streams
          </h1>

          {/* Subtext */}
          <p className="mt-6 text-base leading-7 text-gray-300 sm:text-lg sm:leading-8 md:text-xl text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
            Built on HTTP/3 (QUIC) with automatic WebSocket fallback. Open source protocol for
            realtime pub/sub that guarantees message delivery and ordering.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link
              href="/docs/getting-started"
              className="group relative w-full sm:w-auto rounded-lg bg-brand px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold text-white transition-all duration-200 hover:bg-brand-dark hover:shadow-lg hover:shadow-brand/20 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-transparent text-center"
            >
              <span className="relative z-10">Get Started</span>
              <span className="absolute inset-0 rounded-lg bg-brand-dark opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </Link>
            <Link
              href="/docs/introduction"
              className="w-full sm:w-auto rounded-lg border-2 border-white/20 bg-white/5 backdrop-blur-sm px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold text-white transition-all duration-200 hover:border-white/40 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent text-center"
            >
              Read Docs
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}

