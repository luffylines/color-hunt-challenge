# Color Hunt Challenge

A mobile-first, real-world multiplayer party game. Players race against a 30-second timer to find an object matching a target color, capture a photo, and earn points.

## Product direction

- Multiplayer room lobby with shareable room codes
- Synchronized rounds and server-authoritative timers
- Fresh camera capture and image submission
- AI-assisted color verification with confidence thresholds
- Live scoring, speed bonuses, and leaderboard
- Responsive experience for iOS, Android, tablets, and desktop

## Stack

- Next.js App Router + React + TypeScript
- Tailwind CSS 4 (with a small custom design system)
- Supabase Postgres, Auth, Storage, and Realtime (integration phase)
- Server-side AI vision verification (integration phase)
- Vercel deployment

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current implementation status

The repository currently contains the visual foundation and an interactive local UI preview. Room creation/joining in this preview is not yet connected to a shared backend. Multiplayer synchronization, Supabase persistence, camera upload, AI verification, and authoritative scoring must be implemented before public gameplay.

## Environment variables (planned)

Create a local `.env.local` when backend integration begins. Never commit secrets.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
AI_VISION_API_KEY=
```

## Engineering principles

- Keep secrets and AI calls server-side.
- Treat the server as the source of truth for time, round state, and scores.
- Validate image type, size, ownership, and submission deadline.
- Use private storage paths and short-lived signed URLs.
- Make AI decisions auditable; low-confidence results should be reviewable.
- Design for reconnects, duplicate submissions, and concurrent players.
