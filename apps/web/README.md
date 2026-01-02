# H3Channels Website

Production-ready marketing and documentation website for H3Channels.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Content**: MDX for documentation
- **Search**: FlexSearch (local index)
- **Code Highlighting**: Shiki (via rehype-highlight)

## Design

Inspired by npmjs.com:
- White-first UI
- Minimal color (red/orange accents)
- Clean typography
- Crisp spacing
- Professional, intentional design

## Install

```bash
pnpm install
```

## Development

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001).

## Build

```bash
pnpm build
pnpm start
```

## Project Structure

```
apps/web/
├── app/                    # Next.js app routes
│   ├── (marketing)/       # Marketing pages (/, /pricing, etc)
│   ├── docs/[...slug]/    # Documentation routes
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── SearchModal.tsx
│   ├── DocsSidebar.tsx
│   ├── DocsTOC.tsx
│   ├── CodeBlock.tsx
│   ├── Callout.tsx
│   └── Badge.tsx
├── content/               # MDX content
│   └── docs/             # Documentation pages
│       ├── introduction.mdx
│       ├── getting-started.mdx
│       ├── protocol.mdx
│       ├── server.mdx
│       ├── sdk-js.mdx
│       ├── security.mdx
│       └── troubleshooting.mdx
├── lib/                   # Utilities
│   ├── docs.ts           # MDX loader
│   └── nav.ts            # Navigation config
└── public/               # Static assets
```

## Adding Documentation Pages

1. Create an MDX file in `content/docs/`:

```mdx
---
title: Your Page Title
description: Brief description
lastUpdated: '2026-01-01'
---

# Your Page Title

Content goes here...
```

2. Add to navigation in `lib/nav.ts`:

```typescript
export const docsNav: NavSection[] = [
  {
    title: 'Section Name',
    items: [
      { title: 'Your Page', href: '/docs/your-page' },
    ],
  },
];
```

3. The page will be automatically generated at build time.

## Search

Search indexing happens at build time:

1. All MDX files are parsed
2. Headings and content are extracted
3. FlexSearch index is created
4. Index is queried on user input

To improve search:
- Use descriptive headings (h2, h3)
- Include keywords in frontmatter
- Keep content structured

## Code Highlighting

Code blocks are highlighted using rehype-highlight:

```typescript
const client = new H3ChannelsClient({
  url: 'https://api.example.com',
  token: 'token',
});
```

Supported languages: bash, typescript, javascript, go, json, yaml, etc.

## Deployment

### Vercel (Recommended)

```bash
vercel
```

The site will be deployed with:
- Static generation for all pages
- Edge caching
- Automatic HTTPS

### Docker

```bash
docker build -t h3channels-web .
docker run -p 3000:3000 h3channels-web
```

### Manual

```bash
pnpm build
pnpm start
```

## Environment Variables

No environment variables required for the website. All configuration is in code.

## SEO

- Metadata configured in `app/layout.tsx`
- OpenGraph images in `/public`
- Sitemap generated at build time
- robots.txt included

## Accessibility

- Semantic HTML throughout
- Keyboard navigation support
- Focus indicators on all interactive elements
- ARIA labels on controls
- High contrast text

## License

MIT License - see root LICENSE file.

