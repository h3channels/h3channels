# Deployment Guide

## Quick Deploy to Vercel

The easiest way to deploy is using Vercel:

```bash
cd apps/web
vercel
```

Follow the prompts to link your project. Vercel will:
- Automatically detect Next.js
- Install dependencies
- Build the project
- Deploy to a production URL

## Environment Variables

No environment variables are required for the website. All configuration is in code.

## Build Locally

```bash
# Install dependencies
pnpm install

# Build
pnpm build

# Start production server
pnpm start
```

## Docker Deployment

Create `Dockerfile` in `apps/web`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm install -g pnpm
RUN pnpm build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

Build and run:

```bash
docker build -t h3channels-web .
docker run -p 3000:3000 h3channels-web
```

## Static Export (Optional)

For static hosting (S3, Netlify, etc.):

1. Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
```

2. Build:

```bash
pnpm build
```

3. Upload the `out/` directory to your static host.

Note: Dynamic routes like `[...slug]` require static generation.

## CDN Configuration

For optimal performance, configure your CDN:

- **Cache-Control headers**:
  - Static assets: `public, max-age=31536000, immutable`
  - HTML: `public, max-age=0, must-revalidate`
  
- **Compression**: Enable gzip/brotli
- **HTTP/3**: Enable if supported (Cloudflare, Fastly)

## Custom Domain

### Vercel

1. Go to project settings
2. Add custom domain
3. Configure DNS:
   - A record: `76.76.21.21`
   - Or CNAME: `cname.vercel-dns.com`

### Other Hosts

Point your domain to your deployment URL with an A or CNAME record.

## Monitoring

Add monitoring with:

- **Vercel Analytics**: Built-in
- **Google Analytics**: Add to `app/layout.tsx`
- **PostHog**: Add to `app/layout.tsx` (example below)

```typescript
// app/layout.tsx
import { PostHogProvider } from './providers'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <PostHogProvider>
          {children}
        </PostHogProvider>
      </body>
    </html>
  )
}
```

## Performance Checklist

- [x] Static generation for all pages
- [x] Image optimization (Next.js handles this)
- [x] Font optimization (using next/font)
- [x] Code splitting (automatic)
- [x] Tree shaking (automatic)
- [x] Minification (automatic)
- [ ] Add OG image (`public/og-image.png`)
- [ ] Add favicon (`public/favicon.ico`)
- [ ] Enable analytics (optional)

## Security Headers

Add to `next.config.js`:

```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};
```

## Troubleshooting

### Build Fails

Check Node.js version:
```bash
node --version  # Should be 18+
```

Clear cache:
```bash
rm -rf .next node_modules
pnpm install
pnpm build
```

### Styles Not Loading

Ensure Tailwind is properly configured in `tailwind.config.ts` with correct content paths.

### MDX Files Not Found

Check that `content/docs/*.mdx` files exist and are properly formatted with frontmatter.

### Search Not Working

Search is client-side only. Ensure JavaScript is enabled in the browser.

## Production Checklist

Before going live:

- [ ] Add real OG image
- [ ] Add favicon
- [ ] Update base URL in `app/layout.tsx`
- [ ] Configure custom domain
- [ ] Add analytics (optional)
- [ ] Test all pages
- [ ] Test search functionality
- [ ] Test mobile responsiveness
- [ ] Check accessibility (keyboard navigation, screen readers)
- [ ] Run Lighthouse audit
- [ ] Set up monitoring/error tracking

