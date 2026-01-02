import { NextResponse } from 'next/server';

export async function GET() {
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>H3Channels Status</title>
    <link>https://h3channels.dev/status</link>
    <description>Status updates for H3Channels services</description>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://h3channels.dev/status/rss.xml" rel="self" type="application/rss+xml"/>
    <item>
      <title>All Systems Operational</title>
      <link>https://h3channels.dev/status</link>
      <description>All H3Channels services are running normally.</description>
      <pubDate>${new Date().toUTCString()}</pubDate>
      <guid>https://h3channels.dev/status#operational</guid>
    </item>
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}

