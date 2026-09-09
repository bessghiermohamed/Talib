# طالب | Talib — Your Academic Companion

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + shadcn/ui + Supabase.
Arabic RTL-first mobile-style app for ENS students: courses, lectures,
assignments, schedule, exams, grades, group roster, announcements, supervisor
panels, and an owner-only admin dashboard.

## Architecture

```
src/app/                 App Router pages + REST API routes (Supabase-backed)
src/components/talib/    App views (login/register/student/supervisor/admin)
src/components/ui/       shadcn/ui primitives
src/lib/supabase.ts      Public (anon) client — read-only content access
src/lib/supabase-admin.ts Server-side privileged client (service-role key)
src/lib/talib-store.ts   Zustand store + persisted session (localStorage)
src/lib/password.ts      scrypt password hashing (node:crypto, no deps)
supabase/schema.sql      Base tables + demo data (run first)
supabase/schema-v2.sql   Auth/collaboration tables + RLS (run second)
supabase/schema-v3.sql   Treatment migration: columns + RLS hardening (run third)
```

## Setup

### 1. Supabase

Create a project, then run in the **SQL Editor**, in order:

1. `supabase/schema.sql`
2. `supabase/schema-v2.sql`
3. `supabase/schema-v3.sql`  ← *required by the 2026-09 treatment (adds
   `name/department/year/groupId` to `UserProfile` and closes the
   world-write RLS hole)*

All three are idempotent — safe to re-run.

> If your Supabase project shows `NXDOMAIN` / is unreachable, it is most
> likely **paused** (free tier). Restore it from the Supabase dashboard
> (Project Settings → General → Restore) before deploying.

### 2. Environment variables

Copy `.env.example` to `.env.local` (or set them on Vercel):

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | recommended | Project URL (fallback is compiled in) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | recommended | Public anon key (reads only) |
| `SUPABASE_SERVICE_ROLE_KEY` | **yes for login/register/admin writes** | Bypasses RLS for server routes only — never expose to the client |
| `OWNER_EMAIL` / `OWNER_PASSWORD` | optional | Bootstrap the owner account via `POST /api/seed` |

### 3. Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (type checking enforced)
```

### 4. Seed demo data

From the admin dashboard button, or:

```bash
curl -X POST https://your-app.vercel.app/api/seed
```

`POST /api/seed` is **non-destructive**: it only inserts when the target
tables are empty, never deletes, and requires `SUPABASE_SERVICE_ROLE_KEY`.
Set `OWNER_EMAIL` + `OWNER_PASSWORD` first if you want it to create the
owner account (needed to unlock admin mode in the UI).

## Roles

- **student** — sees courses/lectures/assignments/schedule/exams/grades/group/announcements.
- **supervisor** — additionally sees the supervision panel (scopes assigned by the owner).
- **owner** — the only role that can enter the admin dashboard (`وضع المسؤول`).

## API quick reference

| Route | Notes |
| --- | --- |
| `POST /api/auth/login` | scrypt-hashed passwords; legacy plaintext accounts are auto-upgraded on first login |
| `POST /api/auth/register` | validates input, lowercases email, creates the linked Student record |
| `GET /api/auth/me?email=` | public profile + scopes (session revalidation) |
| `GET /api/grades?email=` | the logged-in student's grades (no longer hard-coded to the demo student) |
| `GET /api/subjects` | normalized `_count.lectures` shape for the UI |
| `GET /api/subjects/[id]` | lowercase relation keys (`lectures/assignments/exams`) |
| `GET /api/lectures/[id]` | `files` relation alias fixed |
| `GET /api/scopes?supervisorId=` | supervisor-filtered (was: all scopes to anyone) |
| `POST /api/seed` | non-destructive Supabase seeder |
| `GET /api/health` | reports service-role mode for debugging deploys |

## Security model (after schema-v3)

- The **anon key** is public and read-only for content tables.
- `UserProfile` is fully closed to anon — passwords (scrypt hashes) are
  reachable only through server routes holding the **service role key**.
- Admin/supervisor write operations run server-side with the service key.
- Client-side `isAdmin` state is gated to the `owner` role at the store
  level (belt-and-suspenders on top of RLS).

## Local Prisma seed (optional, offline dev)

`scripts/seed.ts` seeds a local SQLite file via Prisma for offline
development. Production/demo seeding is `POST /api/seed` (Supabase).
