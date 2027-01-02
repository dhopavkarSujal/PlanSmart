# PlanSmart — Project Tracking

> Daily progress tracker aligned 1-to-1 with your **Google Keep** checklist.

**Companion docs:** [README.md](./README.md) (setup, Prisma workflow & testing) · [PROJECT_DETAILS.md](./PROJECT_DETAILS.md) (architecture, schema, API & security rules)  
**Last updated:** 2027-01-02 (Saturday)  
**Current status:** Phase 2 — Day 6 **In Progress** (`5` days done · Day 6 coding done, verification & push remaining)  
**Schedule:** 2 hours / day · **Revised total:** 13 days (expanded from the original 10-day auth-focused target to give Workspace APIs and UI pages realistic room)  
**Primary branch:** `main`

---

## Roadmap Checklist

### Phase 1: Setup & Database Schema (Days 1–3) — Done

#### Day 1 (2h) — Root Docs & Repo Setup `(Done)`
- [x] Clean boilerplate files (remove unused SVGs in `frontend/public/` and `frontend/AGENTS.md`)
- [x] Set up monorepo folders (`frontend/`, `backend/`) and root `.gitignore`
- [x] Add root `README.md`, `PROJECT_DETAILS.md`, and `PROJECT_TRACKING.md`

#### Day 2 (2h) — App Setup & Dependencies `(Done)`
- [x] Initialize Next.js frontend (App Router, TypeScript, Tailwind CSS) & move pages into `src/app/`
- [x] Initialize Express backend skeleton (`src/server.js`, `config/`, `middleware/`, `routes/`, `controllers/`)
- [x] Install core backend dependencies (`express`, `cors`, `dotenv`, `zod`, `@prisma/client`, `prisma`, `nodemon`; `@clerk/express` installed initially, removed Day 6)

#### Day 3 (2h) — Neon PostgreSQL & Prisma 7.10.1 Schema `(Done)`
- [x] Move stray root `prisma/` folder into `backend/`
- [x] Link Neon PostgreSQL URLs in `backend/.env` (`DATABASE_URL` pooled, `DIRECT_URL` unpooled)
- [x] Configure `backend/prisma.config.ts` (`DIRECT_URL`) and `backend/src/config/db.js` (`@prisma/adapter-pg` + `pg`)
- [x] Define 5 models (`User`, `Task`, `Note`, `Event`, `InspireItem`) with UUIDs, `TIMESTAMPTZ(3)`, `task_priority` enum, and composite indexes *(originally used `clerk_user_id`, migrated to `password_hash` on Day 6)*
- [x] Clear leftover starter tables, run `npx prisma migrate dev --name init`, and manually run `npx prisma generate` (required in Prisma 7)
- [x] Verify all 5 tables in Neon / Prisma Studio and confirm `GET /api/health` returns `{"status":"ok","service":"PlanSmart API"}`

**Phase 1 Definition of Done:** Repo structure clean, `.env` ignored by Git, 5 tables live in Neon, and Express health check responds `200 OK`. *(Met)*

---

### Phase 2: Custom Auth & Validation (Days 4–6) — In Progress

#### Day 4 (2h) — Custom Auth Frontend UI `(Done)`
- [x] Pivot off Clerk for full data ownership inside Neon PostgreSQL *(verify `@clerk/nextjs` is removed in `frontend/package.json`)*
- [x] Restructure Next.js App Router routes to use `page.tsx` subfolder convention
- [x] Build custom `/login`, `/register`, and `/dashboard` UI stubs under `(auth)/` and `(workspace)/`
- [x] Clean root `layout.tsx` and add pass-through placeholder `src/middleware.ts` *(real route gating pending Day 7 cookie vs. `localStorage` decision)*

#### Day 5 (2h) — Zod Validation & Frontend API Client `(Done)`
- [x] Create generic Express `validate` middleware using Zod (`validate.middleware.js`)
- [x] Implement Zod schemas for models & queries (`user`, `task`, `note`, `event`, `inspire`, `query`)
- [x] Build `POST /api/users/sync` user endpoint and controller *(Deprecated on Day 6 — replaced by `POST /api/auth/register`; cleanup tracked below)*
- [x] Add frontend fetch helper `frontend/src/lib/api.ts`

#### Day 6 (2h) — Custom Backend Authentication `(In Progress — 2027-01-02)`
- [x] Uninstall `@clerk/express`; install `bcryptjs` and `jsonwebtoken`
- [x] Add `JWT_SECRET` to `backend/.env` (and placeholder only in `.env.example`)
- [x] Swap `clerkUserId` → `passwordHash` in `backend/prisma/schema.prisma`, run `npx prisma migrate dev --name custom_auth` & `npx prisma generate` (resolved `P2022 ColumnNotFound`)
- [x] Build `auth.validator.js`, `auth.middleware.js` (`requireAuth`), `auth.controller.js`, and `auth.routes.js` (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`)
- [x] Remove leftover `syncUser` import crash and mount `/api/auth` in `server.js`
- [x] Test `POST /api/auth/register` in Postman — returns `201` with user row created in Neon (no `passwordHash` exposed)
- [ ] Run remaining Postman checks: duplicate email (`409`), valid login (`200`), wrong password (`401`), `GET /api/auth/me` without token (`401`) and with `Authorization: Bearer <token>` (`200`)
- [ ] Confirm `password_hash` starts with `$2` in Prisma Studio
- [ ] Save updated `README.md`, `PROJECT_DETAILS.md`, and `PROJECT_TRACKING.md`, verify `git status` excludes `.env`, commit & push Day 6

**Phase 2 Definition of Done:** All 5 auth Postman checks pass, `password_hash` is bcrypt-hashed in Neon, `GET /api/auth/me` rejects missing/invalid JWTs with `401`, and no `.env` files are tracked in Git.

---

### Phase 3: Core Workspace APIs & Frontend Integration (Days 7–11) — Planned

#### Day 7 (2h) — Frontend Auth Wiring & Session Storage `(Planned)`
- [ ] Finalize JWT storage strategy: `HttpOnly`, `Secure`, `SameSite` cookie *(recommended)* vs. `localStorage` + `Authorization: Bearer` header
- [ ] Update `frontend/src/lib/api.ts` to send auth credentials/header and handle `401` redirects
- [ ] Wire `/register`, `/login`, logout, and session check (`GET /api/auth/me`)
- [ ] Activate real protection in `frontend/src/middleware.ts` (if using cookies) or client-side auth guard

#### Day 8 (2h) — Backend CRUD APIs: Tasks & Notes `(Planned)`
- [ ] Build `task.controller.js` / `task.routes.js` (`GET`, `POST`, `PATCH /:id`, `DELETE /:id`) with `completedAt` toggle sync
- [ ] Build `note.controller.js` / `note.routes.js` (`GET` pinned-first, `POST`, `PATCH /:id`, `DELETE /:id`)
- [ ] Enforce middleware order `requireAuth` (`401`) → `validate` (`400`, including `uuidParamSchema` on `:id`) → controller
- [ ] Scope all Prisma queries by `userId: req.userId`; return `404` when `updateMany`/`deleteMany` returns `count === 0`

#### Day 9 (2h) — Backend CRUD APIs: Events, Inspire & Profile `(Planned)`
- [ ] Build `event.controller.js` / `event.routes.js` (`endTime > startTime`, hex color validation)
- [ ] Build `inspire.controller.js` / `inspire.routes.js`
- [ ] Repurpose legacy `user.routes.js` / `user.controller.js` into protected `PUT /api/users/me` (`updateUserSchema`)
- [ ] Smoke-test all CRUD routes in Postman (including malformed UUIDs → `400` and cross-user IDs → `404`)

#### Day 10 (2h) — Workspace Shell & Core Pages UI `(Planned)`
- [ ] Build `(workspace)/layout.tsx`, `Sidebar.tsx`, and top bar using PlanSmart design tokens (`#F8FAFC`, `#FFFFFF`, `#E2E8F0`, `#4F46E5`)
- [ ] Build and connect `/dashboard` summary widgets (KPIs, priority tasks, pinned notes, upcoming events)
- [ ] Build and connect `/tasks` and `/notes` pages to live Express endpoints

#### Day 11 (2h) — Calendar, Inspire & Profile Pages UI `(Planned)`
- [ ] Build and connect `/calendar`, `/inspire`, and `/profile` pages to live Express endpoints
- [ ] Add loading, empty, and error states across all workspace views
- [ ] Build responsive mobile navigation

**Phase 3 Definition of Done:** Every workspace page reads/writes live Neon data scoped strictly to the logged-in user, with no mock placeholders remaining.

---

### Phase 4: Hardening, Testing & Deployment (Days 12–13) — Planned

#### Day 12 (2h) — Security Hardening & End-to-End Testing `(Planned)`
- [ ] Add `helmet` security headers and `express-rate-limit` on `/api/auth/register` and `/api/auth/login`
- [ ] Test full user loop: register → logout → login → CRUD across all 4 modules → profile edit → token expiry
- [ ] Run cross-user isolation test (User A cannot read/edit/delete User B's task, note, event, or inspire item)
- [ ] Fix UI/API bugs and clear remaining Tech Debt items

#### Day 13 (2h) — Production Deployment `(Planned)`
- [ ] Deploy `frontend/` to Vercel and set `NEXT_PUBLIC_API_URL`
- [ ] Deploy `backend/` to Render with `PORT`, `FRONTEND_URL`, `DATABASE_URL` (pooled), `DIRECT_URL` (unpooled), and a fresh production `JWT_SECRET`
- [ ] Run `npx prisma migrate deploy && npx prisma generate` inside Render build/pre-deploy *(never `migrate dev` or `migrate reset`)*
- [ ] Complete the Production QA Checklist below

**Phase 4 Definition of Done:** Live Vercel frontend talks securely over HTTPS to Render API + Neon PostgreSQL with all QA checks green.

---

## Production QA Checklist

- [ ] `GET https://<render-service>.onrender.com/api/health` returns `200 OK`
- [ ] Register, login, logout, and `GET /api/auth/me` work on the deployed Vercel origin (CORS allows exact frontend URL)
- [ ] Protected routes return `401` when called without a token or with an invalid/expired token
- [ ] Cross-user `PATCH` / `DELETE` attempts return `404`
- [ ] No `.env`, `.env.local`, real DB hostnames, or `JWT_SECRET` values exist anywhere in Git history or frontend bundle

---

## Daily Log & Notes

| Date | Day | Hours | Completed | Next Step / Blockers | Commit / Ref |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-29 | Day 1 | — | Created root documentation files, `.gitignore`, and monorepo folder structure | Start Day 2 setup | — |
| 2026-12-30 | Day 2 | — | Initialized Next.js frontend, Express backend skeleton, and core dependencies | Ready for Day 3 Neon PostgreSQL + Prisma setup | — |
| 2026-12-31 | Day 3 | — | Configured Prisma `7.10.1` with Neon (`@prisma/adapter-pg`, `DIRECT_URL`), created 5 schema models, ran `init` migration + `generate`, verified 5 tables | Move to Day 4 Auth UI | — |
| 2027-01-01 | Day 4 | — | Pivoted off Clerk, restructured App Router routes (`page.tsx`), built `/login`, `/register`, and `/dashboard` UI stubs, cleaned root layout | Start Day 5 Zod schemas | — |
| 2027-01-01 | Day 5 | — | Implemented Zod schemas for all models, generic `validate` middleware, `POST /api/users/sync` *(later deprecated)*, and `frontend/src/lib/api.ts` | Move to Day 6 custom JWT auth | — |
| 2027-01-02 | Day 6 | — | Removed `@clerk/express`, installed `bcryptjs` & `jsonwebtoken`, migrated `User` to `password_hash` (fixed `P2022`), built `/api/auth/{register,login,me}` + `requireAuth`, verified `POST /register` (`201`) in Neon | Finish remaining 4 Postman checks, confirm `$2` hash, push docs + Day 6 code | _TBD_ |

---

## Decision Log

| Date | Decision | Rationale |
| :--- | :--- | :--- |
| 2026-12-31 | Pin **Prisma 7.10.1** with `@prisma/adapter-pg` + dual Neon URLs (`DATABASE_URL` pooled, `DIRECT_URL` unpooled) | Keeps CLI migrations reliable on unpooled host while Express uses pooled connections; requires explicit `npx prisma generate` |
| 2027-01-01 | Replace **Clerk** with custom **Neon PostgreSQL + `bcryptjs` + JWT** auth | Full data ownership and zero third-party identity lock-in; `bcryptjs` avoids native Windows build issues |
| 2027-01-01 | Standardize frontend routes on Next.js App Router `page.tsx` subfolders | Required by App Router (`(auth)/login/page.tsx`, `(workspace)/dashboard/page.tsx`) |
| 2027-01-02 | Run `requireAuth` (`401`) **before** Zod `validate` (`400`) on protected routes | Prevents unauthenticated callers from probing request validation rules |
| 2027-01-02 | Expand plan from **10 days → 13 days** (2h/day) | Original 10-day estimate covered auth + dashboard only; adding Tasks, Notes, Events, Inspire, and Profile CRUD + UI needs 3 extra sessions |

---

## Tech Debt & Cleanup Queue

- [ ] **Legacy Clerk-sync files:** Remove or repurpose `backend/src/routes/user.routes.js`, `user.controller.js` (`syncUser`), and `user.validator.js` (`clerkUserId`) into `PUT /api/users/me` (Day 9)
- [ ] **Frontend Clerk check:** Confirm `@clerk/nextjs` is absent from `frontend/package.json`
- [ ] **Token storage decision:** Lock in `HttpOnly` cookie vs. `localStorage` before wiring Day 7 auth and `src/middleware.ts`
- [ ] **`README.md` fixes:** Add missing closing `` ``` `` in Repository Structure block, remove Clerk prerequisite, update Node requirement to `v20.19+ / v22.12+ / v24+`, replace real Neon hostname with placeholders, and fix `/api/plansmart` → `/api/health`
- [ ] **Schema polish (optional):** Add `@db.VarChar(255)` to `User.passwordHash` in `backend/prisma/schema.prisma`, plus optional SQL `LOWER(email)` unique index and `CHECK` constraints
- [ ] **Production hardening:** Add `helmet` and auth route rate limiting (Day 12)

---

## Google Keep Checklist (Copy & Paste)

Sync this block into your Google Keep note titled **PlanSmart — 13-Day Roadmap (2h/day)**:

```text
PlanSmart — 13-Day Roadmap (2h/day)

Phase 1: Setup & Schema
[x] Day 1: Repo folders, .gitignore, root docs
[x] Day 2: Next.js + Express skeleton & core deps
[x] Day 3: Neon PostgreSQL + Prisma 7.10.1 schema & init migration

Phase 2: Custom Auth & Validation
[x] Day 4: Drop Clerk, App Router page.tsx stubs (/login, /register, /dashboard)
[x] Day 5: Zod validators, validate middleware, frontend api.ts
[ ] Day 6: bcryptjs + JWT (/register, /login, /me) — finish Postman checks & push

Phase 3: APIs & Workspace UI
[ ] Day 7: Pick cookie vs localStorage, wire /login, /register, /dashboard, middleware
[ ] Day 8: Backend CRUD — /api/tasks & /api/notes (requireAuth -> validate -> userId)
[ ] Day 9: Backend CRUD — /api/events, /api/inspire, PUT /api/users/me
[ ] Day 10: Workspace Sidebar/layout + live /dashboard, /tasks, /notes
[ ] Day 11: Live /calendar, /inspire, /profile + loading/error states

Phase 4: Hardening & Launch
[ ] Day 12: helmet, auth rate limiting, cross-user E2E testing
[ ] Day 13: Deploy Vercel + Render, prisma migrate deploy, live QA
```