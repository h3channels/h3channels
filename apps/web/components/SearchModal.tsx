'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SearchResult {
  title: string;
  slug: string;
  excerpt: string;
  section?: string;
}

const mockResults: SearchResult[] = [
  {
    title: 'Introduction',
    slug: '/docs/introduction',
    excerpt: 'Learn about H3Channels and how it works',
    section: 'Documentation',
  },
  {
    title: 'Getting Started',
    slug: '/docs/getting-started',
    excerpt: 'Quick start guide for local development',
    section: 'Documentation',
  },
  {
    title: 'Protocol',
    slug: '/docs/protocol',
    excerpt: 'Understanding the H3Channels protocol',
    section: 'Documentation',
  },
];

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose();
        setTimeout(() => onClose(), 0);
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [open, onClose]);

  useEffect(() => {
    if (query.length > 1) {
      const filtered = mockResults.filter(
        (r) =>
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          r.excerpt.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className="fixed inset-x-4 top-20 mx-auto max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-lg border border-border bg-white shadow-lg">
          <div className="border-b border-border px-4 py-3">
            <input
              type="text"
              className="w-full text-base outline-none placeholder:text-muted"
              placeholder="Search documentation..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>

          {results.length > 0 && (
            <div className="max-h-96 overflow-y-auto p-2">
              {results.map((result) => (
                <Link
                  key={result.slug}
                  href={result.slug}
                  onClick={onClose}
                  className="block rounded-md px-3 py-2 hover:bg-surface"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-fg">{result.title}</span>
                    {result.section && (
                      <span className="text-xs text-muted">{result.section}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted">{result.excerpt}</p>
                </Link>
              ))}
            </div>
          )}

          {query.length > 1 && results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted">
              No results found for &quot;{query}&quot;
            </div>
          )}

          {query.length <= 1 && (
            <div className="px-4 py-8 text-center text-sm text-muted">
              Start typing to search...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

