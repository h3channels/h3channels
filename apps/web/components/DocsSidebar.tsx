'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { docsNav } from '@/lib/nav';
import { Badge } from './Badge';

export function DocsSidebar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="sticky top-20 max-h-[calc(100vh-5rem)] overflow-y-auto py-8">
      {docsNav.map((section) => (
        <div key={section.title} className="mb-8">
          <h4 className="mb-3 text-sm font-semibold text-fg">{section.title}</h4>
          <ul className="space-y-2">
            {section.items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-md px-3 py-1.5 text-sm ${
                      isActive
                        ? 'bg-brand/10 font-medium text-brand'
                        : 'text-muted hover:bg-surface hover:text-fg'
                    }`}
                  >
                    <span>{item.title}</span>
                    {item.badge && (
                      <Badge variant={item.badge}>
                        {item.badge.toUpperCase()}
                      </Badge>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden mb-4 rounded-lg border border-border bg-white p-2 shadow-sm hover:shadow-md transition-shadow fixed top-20 left-4 z-50"
        aria-label="Toggle docs menu"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {mobileMenuOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Desktop sidebar */}
      <nav className="hidden lg:block w-64 flex-shrink-0">
        {sidebarContent}
      </nav>

      {/* Mobile sidebar drawer */}
      <nav
        className={`lg:hidden fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-border shadow-xl transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full overflow-y-auto py-8 px-4">
          {sidebarContent}
        </div>
      </nav>
    </>
  );
}

