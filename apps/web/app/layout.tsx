import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'H3Channels - Realtime Pub/Sub over HTTP/3',
  description:
    'HTTP/3 and WebTransport realtime pub/sub protocol with automatic WebSocket fallback. Built for speed, reliability, and scale.',
  metadataBase: new URL('https://h3channels.dev'),
  openGraph: {
    title: 'H3Channels',
    description: 'Realtime pub/sub over HTTP/3 with automatic WebSocket fallback',
    type: 'website',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'H3Channels',
    description: 'Realtime pub/sub over HTTP/3 with automatic WebSocket fallback',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}

