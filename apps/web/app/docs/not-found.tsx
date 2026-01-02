import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-fg">404</h1>
          <p className="mt-4 text-lg text-muted">Page not found</p>
          <div className="mt-8">
            <Link
              href="/docs/introduction"
              className="rounded-md bg-brand px-6 py-3 text-base font-medium text-white hover:bg-brand-dark"
            >
              Go to Documentation
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

