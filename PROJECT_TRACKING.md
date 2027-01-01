# PlanSmart — Project Tracking 📌

> Daily progress tracker aligned with your roadmap checklist.  
> **Schedule:** 2 hours / day · 10 Days total

---

## 🏆 Phase 1: Setup & Architecture (Days 1–3)

#### Day 1 (2h) — Root Docs & Repo Setup
- [x] Clean boilerplate files (remove unused SVGs in `frontend/public/` and `frontend/AGENTS.md`)
- [x] Set up monorepo folders (`frontend/`, `backend/`) and root `.gitignore`
- [x] Add root `README.md`, `PROJECT_DETAILS.md`, and `PROJECT_TRACKING.md`

#### Day 2 (2h) — App Setup & Dependencies
- [x] Initialize Next.js frontend (App Router, TypeScript, Tailwind CSS) & move pages into `src/app/`
- [x] Initialize Express backend skeleton (`src/server.js`, `config/`, `middleware/`, `routes/`, `controllers/`)
- [x] Install core dependencies (`express`, `cors`, `dotenv`, `zod`, `@prisma/client`, `prisma`, `nodemon`)

#### Day 3 (2h) — Database & Prisma 7 Schema
- [x] Link Neon PostgreSQL database connection strings (`DATABASE_URL`, `DIRECT_URL`)
- [x] Configure Prisma 7 schema (`User`, `Task`, `Note`, `Event`, `InspireItem`) with proper UUID & Timestamptz types
- [x] Run initial migration (`npx prisma migrate dev --name init`) and verify 5 tables in Neon / Prisma Studio

---

## 🔐 Phase 2: Auth & DB User Sync (Days 4–6)

#### Day 4 (2h) — Custom Auth Frontend UI
- [x] Remove external Clerk dependencies for full data control
- [x] Restructure Next.js App Router folders using `page.tsx` convention
- [x] Build custom `/login` and `/register` form pages under `src/app/(auth)/`
- [x] Set up root `layout.tsx` shell and placeholder route protection middleware

#### Day 5 (2h) — Input Validation & Backend User Sync
- [x] Create generic Express `validate` middleware using Zod
- [x] Implement Zod schemas for all models (`user`, `task`, `note`, `event`, `inspire`, `query`)
- [x] Build `POST /api/users/sync` user endpoint and controller logic
- [x] Add frontend API helper `src/lib/api.ts`

#### Day 6 (2h) — Custom Backend Authentication (Upcoming)
- [ ] Implement password hashing (bcrypt) and custom JWT session tokens
- [ ] Build `/api/auth/register` and `/api/auth/login` backend controllers
- [ ] Create JWT authentication middleware to protect workspace API endpoints

---

## 📝 Daily Log & Notes

| Date | Day | Completed | Next Step / Blockers |
| :--- | :--- | :--- | :--- |
| 2026-12-29 | Day 1 | Created root documentation files & folder structure | Start Day 2 setup |
| 2026-12-30 | Day 2 | Installed Next.js frontend, Express backend skeleton, and core dependencies | Ready for Day 3 Neon PostgreSQL + Prisma setup |
| 2026-12-31 | Day 3 | Configured Prisma 7 with Neon PostgreSQL, created 5 schema models, and ran initial migration | Move to Day 4 Auth UI |
| 2027-01-01 | Day 4 | Restructured Next.js App Router routes (`page.tsx`), built custom login & register pages, and cleaned root layout | Start Day 5 Zod schemas |
| 2027-01-01 | Day 5 | Implemented Zod schemas for all models, generic validation middleware, user sync API endpoint, and frontend fetch client | Move to Day 6 custom JWT auth |