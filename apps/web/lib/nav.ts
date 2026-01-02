export interface NavSection {
  title: string;
  items: NavItem[];
}

export interface NavItem {
  title: string;
  href: string;
  badge?: 'new' | 'beta';
}

export const docsNav: NavSection[] = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Introduction', href: '/docs/introduction' },
      { title: 'Quick Start', href: '/docs/getting-started' },
    ],
  },
  {
    title: 'Core Concepts',
    items: [
      { title: 'Protocol', href: '/docs/protocol' },
      { title: 'Server', href: '/docs/server' },
      { title: 'JavaScript SDK', href: '/docs/sdk-js' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { title: 'Security', href: '/docs/security' },
      { title: 'Troubleshooting', href: '/docs/troubleshooting' },
    ],
  },
];

