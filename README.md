# Social Media Automation Hub

A self-hosted web app to compose, schedule, and publish social media posts via webhook or Buffer, with encrypted API key storage and optional Bitly link shortening.

## Features
- AES-256-GCM encryption for API tokens (MASTER_KEY in `.env`)
- SQLite storage using `better-sqlite3`
- Cron scheduler (every minute) to dispatch due posts
- REST API for keys, settings, and posts
- UTM helper and optional Bitly shortener
- React (Vite) dashboard in `client/`

## Quick start

1. Create `.env` in project root based on `.env.example`:

```
cp .env.example .env
# Fill MASTER_KEY with a 32-byte key; examples:
#   base64: openssl rand -base64 32
#   hex:    openssl rand -hex 32
```

2. Install dependencies:
```
# root helpers
npm install
# server deps
cd server && npm install && cd ..
# client deps
cd client && npm install && cd ..
```

3. Run in development (both server and client):
```
npm run dev
```
- Server: http://localhost:4000
- Client: http://localhost:5173 (proxy to /api)

4. API overview
- GET `/api/health` – server status
- GET `/api/keys` – list stored API keys (names only)
- POST `/api/keys` – upsert a key: `{ name: 'bitly_token'|'buffer_token'|'webhook_url', value: '...' }`
- GET `/api/settings` – list settings
- POST `/api/settings` – upsert setting: `{ key: 'buffer_profile_id', value: '...' }`
- GET `/api/posts` – list posts
- POST `/api/posts` – create post payload

Create post body example:
```
{
  "caption": "New blog post!",
  "media_url": "https://example.com/image.jpg",
  "affiliate_url": "https://shop.example.com/p/123",
  "include_disclosure": true,
  "utm": { "source": "twitter", "medium": "social", "campaign": "launch" },
  "scheduled_at": "2025-01-01T12:00:00.000Z",
  "target": "webhook", // or "buffer"
  "use_bitly": true
}
```

Scheduler checks every minute. If `scheduled_at` is omitted, the post is queued and sent on the next tick.

5. Configure integrations
- Bitly: save `bitly_token` via `/api/keys`
- Webhook: save `webhook_url` via `/api/keys`
- Buffer: save `buffer_token` via `/api/keys` and `buffer_profile_id` via `/api/settings`

Notes on Buffer API: endpoint and payload may require adjustment per Buffer's latest API. This repo uses a simplified placeholder; update `src/lib/publishers/buffer.js` accordingly.

## Production
- Build the client:
```
cd client && npm run build
```
- Serve the SPA from the server by setting:
```
# in .env
SERVE_CLIENT=true
```
Then run the server (port 4000 by default). The server will serve static files from `client/dist` and `/api` continues to serve JSON.

## Security
- MASTER_KEY never stored in DB; used only to encrypt/decrypt secrets in memory
- AES-256-GCM with random 12-byte IV and auth tag stored alongside ciphertext

## License
MIT