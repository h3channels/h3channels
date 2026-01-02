import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'H3Channels Demo',
  description: 'HTTP/3 WebTransport + WebSocket Pub/Sub Demo',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

