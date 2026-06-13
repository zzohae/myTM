# zzoTask Manager

Personalized Hybrid Schedule & Task Management PWA.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

See **[SETUP.md](./SETUP.md)** for full setup (Supabase, PWA, Web Push, Vercel).

## Environment & security

- **Never commit** `.env.local` or real API keys (see `.gitignore`).
- Copy `.env.example` → `.env.local` and fill in your own Supabase / VAPID values.
- `NEXT_PUBLIC_*` keys are bundled into the browser — use Supabase **RLS**, not the service role key, on the client.

## Tech Stack

- Next.js 15 (App Router) + Tailwind CSS v4
- Supabase (PostgreSQL + Auth + RLS)
- Web Push API (VAPID) / FCM-ready
- Vercel deployment with cron briefings
