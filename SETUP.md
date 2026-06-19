# zzoTask Manager — Project Setup Guide

Personalized Hybrid Schedule & Task Management PWA  
Stack: **Next.js (App Router)** · **Tailwind CSS v4** · **Supabase** · **Web Push / FCM** · **Vercel**

---

## 1. Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20+ (tested on 22) |
| npm | 10+ |
| Supabase CLI | optional (local dev) |
| Vercel CLI | optional (deploy) |

---

## 2. Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 3. Project Structure

```
zzoTaskManager/
├── public/
│   ├── manifest.webmanifest    # PWA manifest
│   ├── sw.js                   # Service Worker (cache + push)
│   └── icons/                  # PWA icons (192, 512, maskable)
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout + SW registration
│   │   ├── page.tsx            # Home
│   │   ├── calendar/           # Calendar views (TODO)
│   │   ├── settings/notifications/
│   │   └── api/
│   │       ├── push/           # subscribe / unsubscribe
│   │       └── cron/briefing/  # 23:30 & 06:40 automated briefing
│   ├── components/
│   │   ├── pwa/                # SW register, push toggle
│   │   └── tasks/              # TaskItem + warning UI
│   ├── lib/
│   │   ├── supabase/           # client, server, middleware
│   │   ├── push/               # Web Push client & server
│   │   └── tasks/              # Anti-procrastination logic
│   ├── types/
│   │   ├── app.types.ts        # Domain types
│   │   └── database.types.ts   # Supabase generated types
│   └── middleware.ts           # Auth session refresh
├── supabase/
│   ├── schema.sql              # DB 초기 스키마 (필수)
│   ├── seed-mock.sql           # 테스트 데이터 (선택)
│   └── reset-data.sql          # 일정·할 일·메모 삭제 (선택)
├── vercel.json                 # Cron jobs (briefings)
├── next.config.ts
└── package.json
```

---

## 4. Supabase Setup

### 4.1 Create Project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy **Project URL** and **anon key** into `.env.local`

### 4.2 Apply Database Schema

**`supabase/schema.sql`** 을 Supabase Dashboard → SQL Editor에서 실행하세요.  
자세한 순서는 [README.md](./README.md)의 Supabase 설정을 참고하세요.

테스트 데이터: `supabase/seed-mock.sql` (선택)

### 4.3 Schema Overview

| Table | Purpose |
|-------|---------|
| `groups` | main_category(개인/학교/회사) + sub_category |
| `schedules` | group_id, start_time / end_time |
| `tasks` | group_id, deadline, recurrence, completion |

TypeScript 타입: `src/types/database.types.ts`

---

## 5. PWA Configuration

### 5.1 Manifest

`public/manifest.webmanifest` — standalone display, dark theme, shortcuts.

### 5.2 Service Worker

`public/sw.js` handles:

- **Install / activate** — cache shell assets
- **Fetch** — network-first with cache fallback
- **Push** — show notifications from server
- **notificationclick** — focus or open app URL

Registered in `src/components/pwa/ServiceWorkerRegister.tsx` from root layout.

### 5.3 Icons

Add PNG files to `public/icons/`:

- `icon-192.png` (192×192)
- `icon-512.png` (512×512)
- `icon-512-maskable.png` (512×512, safe zone for maskable)

---

## 6. Web Push Setup

### 6.1 Generate VAPID Keys

```bash
npx web-push generate-vapid-keys
```

Add to `.env.local`:

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<publicKey>
VAPID_PRIVATE_KEY=<privateKey>
VAPID_SUBJECT=mailto:your-email@example.com
```

### 6.2 Client Flow

1. User clicks **Enable Push** on `/settings/notifications`
2. Browser requests permission → `pushManager.subscribe()`
3. Subscription POSTed to `/api/push/subscribe` → saved in Supabase

### 6.3 Server Push (Briefings)

Cron route: `GET /api/cron/briefing?type=night|morning`

| Time (KST) | Type | Message |
|------------|------|---------|
| 23:30 | night | Tomorrow schedule + task count |
| 06:40 | morning | Today's timeline summary |

`vercel.json` cron schedules use **UTC** (KST − 9h).

Set `CRON_SECRET` in Vercel env; cron sends `Authorization: Bearer <CRON_SECRET>`.

### 6.4 Firebase Cloud Messaging (Optional)

For hybrid/native push later:

```env
NEXT_PUBLIC_FCM_VAPID_KEY=...
FCM_SERVER_KEY=...
```

FCM can reuse the same service worker `push` event handler.

---

## 7. Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | cron/jobs | Server-only operations |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | push | VAPID public key |
| `VAPID_PRIVATE_KEY` | push | VAPID private key |
| `VAPID_SUBJECT` | push | mailto: or https:// URL |
| `CRON_SECRET` | production | Protects cron endpoint |
| `NEXT_PUBLIC_APP_URL` | deploy | e.g. https://your-app.vercel.app |

---

## 8. Vercel Deployment

```bash
npm i -g vercel
vercel
```

1. Connect Git repo or deploy from CLI
2. Add all env vars in Vercel Dashboard → Settings → Environment Variables
3. Enable **PWA**: manifest + SW are served from `/public`
4. Cron jobs auto-configured via `vercel.json`

---

## 9. Spec Implementation Checklist

### Calendar & Grouping
- [ ] PC: Weekly timeline (top) + Monthly calendar (bottom)
- [ ] Mobile: Daily timeline (default) ↔ Monthly toggle
- [ ] Group color themes (Personal/School/Company)

### Tasks
- [x] `completed_at` timestamp on completion
- [x] Strikethrough + 50% opacity CSS (`.task-completed`)
- [x] Option B: uncompleted stays on original deadline (schema)
- [x] Warning UI: bold, 🚫, no animation (`.task-warning`)

### Notifications
- [x] Group default notify minutes (DB trigger on schedules)
- [x] Briefing cron endpoints (23:30 / 06:40 KST)
- [x] Web Push subscribe/unsubscribe API

---

## 10. Useful Commands

```bash
npm run dev          # Development (Turbopack)
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run db:types     # Regenerate Supabase types
```

---

## 11. Next Steps

1. Add auth UI (Supabase Auth — email or OAuth)
2. Implement calendar components (`/calendar`)
3. Wire task CRUD + completion with `task_completions`
4. Schedule reminder jobs (group default offset before `starts_at`)
5. Add real PWA icons and test install on Galaxy S25 Edge + desktop Chrome
