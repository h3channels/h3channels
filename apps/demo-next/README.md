# H3Channels Demo App

Next.js demo application showcasing H3Channels features.

## Features

- Real-time price feed (datagram mode)
- Telemetry feed (datagram mode)
- Chat room (reliable stream mode)
- Connection state monitoring
- Network chaos simulation (client-side message dropping)

## Setup

1. Set environment variables:

```bash
export NEXT_PUBLIC_SERVER_URL=https://localhost:8443
export NEXT_PUBLIC_TOKEN=devtoken
```

2. Start the development server:

```bash
pnpm dev
```

3. Open `http://localhost:3000` in your browser.

## Usage

1. Click "Connect" to establish a connection
2. Subscribe to feeds using the toggle buttons
3. Send chat messages using the input box
4. Use "Broadcast Tick" to publish a price update
5. Adjust "Chaos Mode" slider to simulate network issues

