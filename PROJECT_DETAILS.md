# PlanSmart — Project Details

> Architectural blueprint, technology stack, request workflows, database schema, API reference, security rules, design system, and deployment guide for **PlanSmart**.

**Companion docs:** [README.md](./README.md) (local setup, Prisma workflow & testing) · [PROJECT_TRACKING.md](./PROJECT_TRACKING.md) (daily progress tracker)  
**Last updated:** 2027-01-02 (Day 6 — custom backend authentication)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Application Workflows](#4-application-workflows)
5. [Database Design](#5-database-design)
6. [Application Routes](#6-application-routes)
7. [Backend API Reference](#7-backend-api-reference)
8. [Security and Data Protection](#8-security-and-data-protection)
9. [Design System](#9-design-system)
10. [Environment Configuration](#10-environment-configuration)
11. [Deployment](#11-deployment)
12. [Documentation Maintenance](#12-documentation-maintenance)

---

## 1. Project Overview

**PlanSmart** is a full-stack personal productivity workspace that brings daily planning tools into one calm, user-scoped interface.

### Core Features

- **Dashboard:** Central overview of workspace metrics, upcoming events, priority tasks, pinned notes, and daily inspiration.
- **Tasks:** Create, filter, prioritize (`low`, `medium`, `high`), update, complete, and delete tasks.
- **Notes:** Create, edit, and pin Markdown notes.
- **Calendar:** Schedule timed and all-day events with color coding and time-range validation.
- **Inspire:** Save motivational quotes and personal goals.
- **Profile:** View and update user account details and avatar.
- **Custom Authentication:** Application-managed registration, login, and session verification backed directly by Neon PostgreSQL.

### Layer Separation

- **Next.js Frontend (`frontend/`):** Renders public and workspace UI, manages client state, and calls the REST API.
- **Express Backend (`backend/`):** Handles authentication, authorization, Zod validation, business logic, and Prisma queries.
- **Neon PostgreSQL:** Stores user accounts, password hashes, and all user-owned productivity records.

---

## 2. Technology Stack

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Runtime** | Node.js (v20.19+, v22.12+, or v24+; Prisma 7 requirement) | Runs frontend tooling and Express API |
| **Frontend framework** | Next.js 16 (App Router), React, TypeScript | File-based routing, route groups, typed UI |
| **Styling & icons** | Tailwind CSS, `lucide-react`, `Inter` (`next/font/google`) | Design-token styling and consistent iconography |
| **Backend framework** | Express.js, `cors`, `dotenv`, `nodemon` (dev) | REST API server, middleware, routing, controllers |
| **Database** | Neon PostgreSQL (serverless) | Persistent relational data storage |
| **ORM & adapter** | Prisma 7 (`@prisma/client`), `@prisma/adapter-pg`, `pg` | Type-safe queries, schema management, migrations |
| **Authentication** | `bcryptjs` + `jsonwebtoken` | Password hashing (10 salt rounds) and signed JWTs |
| **Validation** | Zod | Request body, URL param, and query validation |
| **API testing** | Postman | Manual endpoint verification |
| **Hosting** | Vercel (Frontend) & Render (Backend) | Production deployment targets |

*Planned additions later: `helmet` security headers, auth rate limiting, GitHub Actions CI, and Sentry error monitoring.*

### Dual Neon Connection Strategy

| Variable | Connection Type | Used By | Purpose |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Pooled (`-pooler` hostname) | `backend/src/config/db.js` (`@prisma/adapter-pg`) | Runtime Express queries |
| `DIRECT_URL` | Direct / unpooled (no `-pooler`) | `backend/prisma.config.ts` | Prisma CLI schema & migration commands |

Both URLs must point to the same Neon endpoint and database name. Never run migrations through the pooled connection string.

---

## 3. System Architecture

### 3.1 High-Level Architecture

```mermaid
flowchart TB
    Browser["Client Browser"]

    subgraph Frontend["Frontend — Next.js 16 (App Router)"]
        MW["middleware.ts<br/>Edge Route Check"]
        Public["Public Pages<br/>/ · /login · /register"]
        Workspace["Workspace Pages<br/>/dashboard · /tasks · /notes · /calendar · /inspire · /profile"]
        ApiClient["API Client<br/>src/lib/api.ts"]
        MW --> Public
        MW --> Workspace
        Public --> ApiClient
        Workspace --> ApiClient
    end

    subgraph Backend["Backend — Node.js + Express"]
        Entry["server.js<br/>CORS + JSON Parser"]
        Router["Express Routes<br/>/api/health · /api/auth · /api/users · /api/tasks · /api/notes · /api/events · /api/inspire"]
        AuthGate{"Protected route?"}
        AuthMW["requireAuth<br/>auth.middleware.js (401)"]
        ValidateMW["validate(schema)<br/>validate.middleware.js (400)"]
        Controllers["Controllers<br/>auth · user · task · note · event · inspire"]
        Entry --> Router --> AuthGate
        AuthGate -- "Yes" --> AuthMW --> ValidateMW --> Controllers
        AuthGate -- "No" --> ValidateMW
    end

    subgraph Data["Data Layer"]
        Prisma["Prisma 7 Client<br/>@prisma/adapter-pg"]
        Pooled["DATABASE_URL<br/>Pooled"]
        Direct["DIRECT_URL<br/>Unpooled via prisma.config.ts"]
        DB[("Neon PostgreSQL")]
        Prisma --> Pooled --> DB
        Direct -. "prisma migrate CLI" .-> DB
    end

    Browser --> MW
    ApiClient -- "HTTPS · REST · JSON<br/>Authorization: Bearer JWT" --> Entry
    Controllers --> Prisma
```

### 3.2 Backend Request Lifecycle

On protected routes, **JWT verification runs before Zod validation** so unauthenticated callers cannot probe input schema rules or receive `400` field details.

1. Express receives the HTTP request.
2. `cors` (allowlisting `FRONTEND_URL`) and `express.json()` run.
3. Express matches the route handler.
4. **Protected routes only:** `requireAuth` (`auth.middleware.js`) verifies the `Authorization: Bearer` JWT signature and expiration, sets `req.userId = payload.userId`, or returns `401`.
5. `validate(schema)` (`validate.middleware.js`) validates `body`, `params`, or `query` via Zod and returns `400` on invalid input.
6. The controller executes business logic and runs Prisma queries scoped to `req.userId`.
7. Express returns a consistent JSON response.

Public routes (`GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`) skip Step 4.

### 3.3 Frontend Routing Structure

Next.js App Router requires every accessible route to be a `page.tsx` file inside its folder. Route groups in parentheses (`(auth)`, `(workspace)`) organize files without affecting the URL:

- `src/app/(auth)/login/page.tsx` → `/login`
- `src/app/(workspace)/tasks/page.tsx` → `/tasks`

---

## 4. Application Workflows

### 4.1 User Registration (`POST /api/auth/register`)

```mermaid
flowchart TD
    A["User submits /register form"] --> B["POST /api/auth/register<br/>(name, email, password)"]
    B --> C["validate(registerSchema)<br/>trim name, lowercase email, password 8-72 chars"]
    C --> D{"Valid payload?"}
    D -- "No" --> E["400 Bad Request"]
    D -- "Yes" --> F["Check email uniqueness in users"]
    F --> G{"Email exists?"}
    G -- "Yes" --> H["409 Conflict"]
    G -- "No" --> I["Hash password with bcryptjs<br/>(10 salt rounds)"]
    I --> J["Insert User row with UUID<br/>select public fields only"]
    J --> K["Sign JWT (userId, expiresIn: 7d)"]
    K --> L["201 Created: status, token, user"]
    L --> M["Client stores session & navigates to /dashboard"]
```

### 4.2 User Login (`POST /api/auth/login`)

```mermaid
flowchart TD
    A["User submits /login form"] --> B["POST /api/auth/login<br/>(email, password)"]
    B --> C["validate(loginSchema)<br/>lowercase email, password 1-72 chars"]
    C --> D{"Valid payload?"}
    D -- "No" --> E["400 Bad Request"]
    D -- "Yes" --> F["Find user by email"]
    F --> G{"User found?"}
    G -- "No" --> H["401 Invalid email or password"]
    G -- "Yes" --> I["bcrypt.compare(password, user.passwordHash)"]
    I --> J{"Password match?"}
    J -- "No" --> H
    J -- "Yes" --> K["Sign JWT (userId, expiresIn: 7d)"]
    K --> L["200 OK: status, token, safe user"]
    L --> M["Client stores session & navigates to /dashboard"]
```

Both "user not found" and "wrong password" return the exact same `401` message (`Invalid email or password`) to prevent email enumeration.

### 4.3 Protected Workspace Request

```mermaid
flowchart TD
    A["User interacts with protected page"] --> B["src/lib/api.ts builds request"]
    B --> C["Attach header: Authorization Bearer JWT"]
    C --> D["Express receives request"]
    D --> E["requireAuth verifies JWT signature & expiry"]
    E --> F{"Valid JWT?"}
    F -- "No" --> G["401 Unauthorized"]
    F -- "Yes" --> H["Set req.userId from token payload"]
    H --> I["validate(schema) checks params / query / body"]
    I --> J{"Valid input?"}
    J -- "No" --> K["400 Bad Request"]
    J -- "Yes" --> L["Controller executes user-scoped Prisma query"]
    L --> M["Return only req.userId records (or 404 if count = 0)"]
```

---

## 5. Database Design

PlanSmart uses **PostgreSQL UUID primary keys** (`gen_random_uuid()`), **`TIMESTAMPTZ(3)`** timestamps, explicit `VARCHAR` limits, a PostgreSQL enum for task priority, and **`ON DELETE CASCADE`** on all child foreign keys.

### 5.1 Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    USERS ||--o{ NOTES : owns
    USERS ||--o{ EVENTS : owns
    USERS ||--o{ INSPIRE_ITEMS : owns

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar name "nullable"
        text avatar_url "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    TASKS {
        uuid id PK
        uuid user_id FK
        varchar title
        text description "nullable"
        task_priority priority "low, medium, high"
        boolean is_completed
        timestamptz due_date "nullable"
        timestamptz completed_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    NOTES {
        uuid id PK
        uuid user_id FK
        varchar title
        text content
        boolean is_pinned
        timestamptz created_at
        timestamptz updated_at
    }

    EVENTS {
        uuid id PK
        uuid user_id FK
        varchar title
        text description "nullable"
        timestamptz start_time
        timestamptz end_time
        boolean is_all_day
        varchar color
        timestamptz created_at
        timestamptz updated_at
    }

    INSPIRE_ITEMS {
        uuid id PK
        uuid user_id FK
        text quote
        varchar author
        text goal_text "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
```

### 5.2 Table Summary, Defaults & Indexes

| Table | Purpose | Defaults & Key Constraints | Composite Indexes |
| :--- | :--- | :--- | :--- |
| `users` | Account identity & credentials | `id`: `gen_random_uuid()`; `email`: unique `VARCHAR(255)`; `password_hash`: `VARCHAR(255)` recommended (add `@db.VarChar(255)` in `schema.prisma` for consistency); `name`: nullable `VARCHAR(150)` | Unique index on `email` |
| `tasks` | To-do items & priority tracking | `priority`: enum `task_priority` (`low \| medium \| high`), default `medium`; `is_completed`: `false`; `title`: `VARCHAR(255)` | `(user_id, is_completed, due_date)`, `(user_id, priority)`, `(user_id, created_at DESC)` |
| `notes` | Markdown notes & pins | `content`: `""`; `is_pinned`: `false`; `title`: `VARCHAR(255)` | `(user_id, is_pinned, updated_at DESC)` |
| `events` | Calendar schedule entries | `is_all_day`: `false`; `color`: `#4F46E5` (`VARCHAR(20)`); `title`: `VARCHAR(255)` | `(user_id, start_time, end_time)` |
| `inspire_items` | Motivational quotes & goals | `author`: `"Unknown"` (`VARCHAR(150)`); `goal_text`: nullable `TEXT` | `(user_id, created_at DESC)` |

### 5.3 Relational & Domain Rules

- Deleting a `users` row cascades to all dependent `tasks`, `notes`, `events`, and `inspire_items`.
- **Task completion invariant:** Whenever `isCompleted` toggles to `true`, set `completedAt = new Date()`; when toggled back to `false`, reset `completedAt = null`.
- **Case-insensitive emails:** Zod normalizes emails with `.trim().toLowerCase()`. PostgreSQL `UNIQUE` on `email` is case-sensitive by default unless you add a SQL expression index (below).
- **Updated timestamps:** Prisma's `@updatedAt` runs inside Prisma Client only; raw SQL updates must set `updated_at = NOW()` explicitly.
- **Optional PostgreSQL-level constraints** (append via `npx prisma migrate dev --create-only --name <name>` if you want DB enforcement in addition to Zod):
  - `CREATE UNIQUE INDEX "users_email_lower_idx" ON "users" (LOWER("email"));`
  - Non-blank `CHECK (length(btrim("title")) > 0)` on `tasks`, `notes`, `events`, and `quote` on `inspire_items`
  - `CHECK ("end_time" > "start_time")` on `events`
  - `CHECK ("color" ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$')` on `events`
  - `CHECK (("is_completed" = true AND "completed_at" IS NOT NULL) OR ("is_completed" = false AND "completed_at" IS NULL))` on `tasks`

`backend/prisma/schema.prisma` and `backend/prisma/migrations/` remain the authoritative source of truth for exact column definitions.

---

## 6. Application Routes

### 6.1 Frontend Route Map

| URL | App Router File | Access | Status | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Public | Implemented (stub) | PlanSmart landing page |
| `/login` | `src/app/(auth)/login/page.tsx` | Public | Implemented (UI stub) | Custom login form |
| `/register` | `src/app/(auth)/register/page.tsx` | Public | Implemented (UI stub) | Custom registration form |
| `/dashboard` | `src/app/(workspace)/dashboard/page.tsx` | Protected | Implemented (shell) | Workspace overview & widgets |
| `/tasks` | `src/app/(workspace)/tasks/page.tsx` | Protected | Planned | Task manager view |
| `/notes` | `src/app/(workspace)/notes/page.tsx` | Protected | Planned | Markdown notes editor & pin grid |
| `/calendar` | `src/app/(workspace)/calendar/page.tsx` | Protected | Planned | Schedule & event planner |
| `/inspire` | `src/app/(workspace)/inspire/page.tsx` | Protected | Planned | Quotes & personal goals hub |
| `/profile` | `src/app/(workspace)/profile/page.tsx` | Protected | Planned | Account profile & settings |

*Note on protection:* `src/middleware.ts` is currently a pass-through placeholder until the JWT storage strategy (`HttpOnly` cookie vs. client-side token) is finalized (see [Section 8.4](#84-secrets-token-storage--hardening)).

### 6.2 Frontend Source Structure

```text
frontend/
└── src/
    ├── middleware.ts                  # Edge route check (currently pass-through placeholder)
    ├── lib/
    │   └── api.ts                     # Centralized fetch helper (NEXT_PUBLIC_API_URL)
    ├── components/                    # Planned: ui/, layout/ (Sidebar, Navbar), dashboard/
    └── app/
        ├── globals.css                # Tailwind CSS & global styles
        ├── layout.tsx                 # Root HTML shell & Inter font
        ├── page.tsx                   # /
        ├── (auth)/
        │   ├── login/page.tsx         # /login
        │   └── register/page.tsx      # /register
        └── (workspace)/
            ├── layout.tsx             # Planned: shared workspace sidebar & top bar shell
            ├── dashboard/page.tsx     # /dashboard
            ├── tasks/page.tsx         # /tasks (planned)
            ├── notes/page.tsx         # /notes (planned)
            ├── calendar/page.tsx      # /calendar (planned)
            ├── inspire/page.tsx       # /inspire (planned)
            └── profile/page.tsx       # /profile (planned)
```

---

## 7. Backend API Reference

### 7.1 Endpoints Inventory

| Method | Endpoint | Middleware Order | Validation Schema | Auth | Status | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | — | No | Implemented | Health check (`{"status":"ok","service":"PlanSmart API"}`) |
| `POST` | `/api/auth/register` | `validate` | `registerSchema` (`body`) | No | Implemented | Create user (`bcryptjs`), return `201` + JWT + safe user |
| `POST` | `/api/auth/login` | `validate` | `loginSchema` (`body`) | No | Implemented | Verify password, return `200` + JWT + safe user |
| `GET` | `/api/auth/me` | `requireAuth` | — | Yes | Implemented | Verify session token & return current user profile |
| `PUT` | `/api/users/me` | `requireAuth` → `validate` | `updateUserSchema` (`body`) | Yes | Planned | Update name or avatar URL (never role/id/passwordHash directly) |
| `GET` | `/api/tasks` | `requireAuth` → `validate` | `paginationQuerySchema` (`query`) | Yes | Planned | List authenticated user's tasks |
| `POST` | `/api/tasks` | `requireAuth` → `validate` | `createTaskSchema` (`body`) | Yes | Planned | Create task scoped to `req.userId` |
| `PATCH` | `/api/tasks/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`), `updateTaskSchema` (`body`) | Yes | Planned | Update task fields & sync `completedAt` |
| `DELETE` | `/api/tasks/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`) | Yes | Planned | Delete task owned by `req.userId` |
| `GET` | `/api/notes` | `requireAuth` → `validate` | `paginationQuerySchema` (`query`) | Yes | Planned | List notes (pinned first, then `updatedAt DESC`) |
| `POST` | `/api/notes` | `requireAuth` → `validate` | `createNoteSchema` (`body`) | Yes | Planned | Create note scoped to `req.userId` |
| `PATCH` | `/api/notes/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`), `updateNoteSchema` (`body`) | Yes | Planned | Update note title, content, or pin state |
| `DELETE` | `/api/notes/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`) | Yes | Planned | Delete note owned by `req.userId` |
| `GET` | `/api/events` | `requireAuth` → `validate` | `paginationQuerySchema` (`query`) | Yes | Planned | List calendar events |
| `POST` | `/api/events` | `requireAuth` → `validate` | `createEventSchema` (`body`) | Yes | Planned | Create event (`endTime > startTime`, hex color) |
| `PATCH` | `/api/events/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`), `updateEventSchema` (`body`) | Yes | Planned | Update event fields & time range |
| `DELETE` | `/api/events/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`) | Yes | Planned | Delete event owned by `req.userId` |
| `GET` | `/api/inspire` | `requireAuth` → `validate` | `paginationQuerySchema` (`query`) | Yes | Planned | List saved quotes & goals |
| `POST` | `/api/inspire` | `requireAuth` → `validate` | `createInspireSchema` (`body`) | Yes | Planned | Create quote/goal item |
| `PATCH` | `/api/inspire/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`), `updateInspireSchema` (`body`) | Yes | Planned | Update quote, author, or goal text |
| `DELETE` | `/api/inspire/:id` | `requireAuth` → `validate` | `uuidParamSchema` (`params`) | Yes | Planned | Delete inspiration item |

**Canonical session route:** `GET /api/auth/me` is the active endpoint for fetching the authenticated user on load (replaces the earlier draft's `GET /api/users/me`).

### 7.2 Standard Response & Error Conventions

| Status Code | Meaning | Typical JSON Shape |
| :--- | :--- | :--- |
| `200 OK` | Request succeeded | `{ "status": "success", "data": ... }` (auth returns `token` + `user`) |
| `201 Created` | Resource created | `{ "status": "success", "token": "...", "user": { ... } }` or created item |
| `400 Bad Request` | Zod validation failed | `{ "error": "Validation failed", "details": { ... } }` |
| `401 Unauthorized` | Missing/invalid/expired JWT or bad login credentials | `{ "error": "Invalid or expired token" }` |
| `403 Forbidden` | Authenticated, but denied access to action | `{ "error": "Forbidden" }` |
| `404 Not Found` | Resource missing or not owned by `req.userId` (`count === 0`) | `{ "error": "Resource not found" }` |
| `409 Conflict` | Duplicate email on registration | `{ "error": "Email is already registered" }` |
| `500 Internal Server Error` | Unhandled server/DB error | `{ "error": "Failed to ..." }` (never leak stack traces or SQL) |

**Pagination query defaults (`paginationQuerySchema`):** `page` (`1`), `limit` (`10`, range `1–100`), optional `search`, optional `sortBy`, `order` (`"desc"` default, `"asc" | "desc"`).

### 7.3 Deprecated / Removed Routes

- **`POST /api/users/sync`** (`user.routes.js` / `user.controller.js` / `syncUserSchema`): Deprecated artifact from the initial third-party auth setup. Custom registration (`POST /api/auth/register`) writes directly to `users` in Neon. Leave `/api/users` unmounted until repurposed for `PUT /api/users/me`.

---

## 8. Security and Data Protection

### 8.1 Authentication Rules

- **Password hashing:** `bcryptjs` with **10 salt rounds** (`SALT_ROUNDS = 10`). Never store or log plaintext passwords.
- **Password length bounds:** `registerSchema` enforces `min(8)` and `max(72)` characters (bcrypt ignores bytes beyond 72).
- **Email normalization:** Trim and lowercase emails in Zod before lookup or insert.
- **JWT signing & expiry:** Signed with `process.env.JWT_SECRET`, payload `{ userId }`, `expiresIn: "7d"`.
- **Fail-fast startup:** `server.js` throws on boot if `JWT_SECRET` is missing.
- **Safe user projection:** Every `prisma.user` response query must explicitly `select` safe fields (`id`, `name`, `email`, `avatarUrl`, `createdAt`) and omit `passwordHash`.
- **Generic auth errors:** Invalid email and invalid password return the same `401` message.

### 8.2 Authorization & Ownership Scoping

Every read, update, and delete on user-owned tables must scope by `req.userId` derived from the verified JWT—never from `req.body.userId`, `req.params`, or `req.query`.

```js
// Read only records belonging to the authenticated user
const tasks = await prisma.task.findMany({
  where: { userId: req.userId },
});

// Update / delete safely — return 404 when count === 0
const result = await prisma.task.updateMany({
  where: { id: taskId, userId: req.userId },
  data: updateData,
});

if (result.count === 0) {
  return res.status(404).json({ error: "Task not found" });
}
```

`updateMany` and `deleteMany` do **not** throw when no row matches—checking `result.count === 0` prevents falsely returning `200 OK` for missing IDs or another user's record ID.

### 8.3 Input Validation

- Run `requireAuth` **before** `validate(schema)` on all protected routes.
- Validate request `body`, route `params` (`uuidParamSchema` for every `:id`), and `query` strings (`paginationQuerySchema`).
- Key schema checks: `event.validator.js` enforces valid ISO datetimes, `endTime > startTime`, and `#RRGGBB` / `#RRGGBBAA` hex colors.
- Treat frontend validation as UX only; backend Zod schemas are the security boundary.

### 8.4 Secrets, Token Storage & Hardening

- **Secrets:** Keep `DATABASE_URL`, `DIRECT_URL`, and `JWT_SECRET` strictly in `backend/.env` (excluded via root `.gitignore`). Never expose them with `NEXT_PUBLIC_`.
- **Browser JWT storage (decide before finishing Day 7):**
  - **Recommended — `HttpOnly`, `Secure`, `SameSite` cookie:** Lets Next.js `middleware.ts` protect `/dashboard`, `/tasks`, etc. server-side and shields the JWT from JavaScript XSS reads. Requires matching CORS `credentials: true` and `credentials: "include"` in `fetchApi`.
  - **Alternative — `localStorage` + `Authorization: Bearer` header:** Simpler across separate localhost/Vercel/Render domains, but Next.js edge `middleware.ts` cannot read `localStorage` (route redirects must happen client-side after mount) and tokens are readable by any XSS script.
- **Planned hardening (Phase 3/4):** Add `helmet` security headers and `express-rate-limit` on `/api/auth/register` and `/api/auth/login`.
- **Transport:** Enforce HTTPS between Vercel, Render, and Neon in production.

---

## 9. Design System

| Token | Value | Usage |
| :--- | :--- | :--- |
| **Canvas background** | `#F8FAFC` (Slate 50) | App background |
| **Surface / cards** | `#FFFFFF` + `1px solid #E2E8F0` + `shadow-sm` | Workspace cards & modals |
| **Primary brand accent** | `#4F46E5` (Indigo 600), hover `#4338CA` | Primary buttons, active nav item, default event color |
| **Secondary accent** | `#8B5CF6` (Violet 500) | Highlights & secondary accents |
| **Text — headings** | `#0F172A` (Slate 900) | Titles & primary metrics |
| **Text — body** | `#334155` (Slate 700) | Paragraphs & nav labels |
| **Text — muted** | `#64748B` (Slate 500) | Subtitles, placeholders, dates |
| **Status — completed** | `#10B981` (Emerald 500) | Completed tasks & success states |
| **Status — medium / warning** | `#F59E0B` (Amber 500) | Medium priority & warnings |
| **Status — high / destructive** | `#F43F5E` (Rose 500) | High priority & delete actions |
| **Typography** | `Inter` (`tabular-nums` on dates, KPIs, timestamps) | Global font family |
| **Border radius** | `16px` (`rounded-2xl`) cards, `8px` (`rounded-lg`) buttons/inputs, `9999px` badges/avatars | Component geometry |
| **Layout** | 8pt spacing grid, `w-64` (256px) desktop sidebar, mobile bottom nav (planned) | Responsive workspace shell |

---

## 10. Environment Configuration

Use separate environment values for local development and production. Mirror dummy placeholder keys only in `.env.example`.

### Backend (`backend/.env`)

| Variable | Example (Placeholder) | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5000` | Express server port |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |
| `DATABASE_URL` | `postgresql://user:pass@ep-your-project-pooler.region.aws.neon.tech/neondb?sslmode=require` | Pooled Neon connection for runtime Prisma queries |
| `DIRECT_URL` | `postgresql://user:pass@ep-your-project.region.aws.neon.tech/neondb?sslmode=require` | Unpooled Neon connection for Prisma migrations |
| `JWT_SECRET` | Generated 64-char hex string | Signs & verifies JWTs |

Generate a strong `JWT_SECRET` locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend (`frontend/.env.local`)

| Variable | Example (Placeholder) | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Base REST API URL consumed by `src/lib/api.ts` |

---

## 11. Deployment

| Component | Platform | Responsibility |
| :--- | :--- | :--- |
| Frontend (`frontend/`) | Vercel | Build & serve Next.js 16 app |
| Backend (`backend/`) | Render | Run & expose Express REST API |
| Database | Neon | Managed serverless PostgreSQL |

### Production Checklist

- Set `NEXT_PUBLIC_API_URL` on Vercel to the deployed Render HTTPS API URL (e.g., `https://<service>.onrender.com/api`).
- Set `PORT`, `FRONTEND_URL` (exact Vercel origin, no trailing slash), `DATABASE_URL` (pooled), `DIRECT_URL` (unpooled), and a fresh production `JWT_SECRET` on Render.
- In Render's build/pre-deploy step inside `backend/`, run:
  ```bash
  npx prisma migrate deploy && npx prisma generate
  ```
  Never run `prisma migrate dev` or `prisma migrate reset` in production.
- Verify `/api/health`, registration, login, `401` on missing/bad token, `404` on cross-user resource IDs, and CORS headers against the live HTTPS deployment.

---

## 12. Documentation Maintenance

Keep this file aligned with code changes:

- **Routes:** Update Section 6 and Section 7 status columns whenever pages or endpoints move from `Planned` to `Implemented`.
- **Database:** Update Section 5 ER diagram, defaults, and indexes whenever `backend/prisma/schema.prisma` or `migrations/` change.
- **Security / Auth:** Update Section 4 and Section 8 if token lifetimes, cookie settings, refresh flows, or rate limiting change.
- **Infrastructure:** Update Section 10 and Section 11 when env vars or hosting platforms change.

### Open Decisions

1. **Browser token storage:** Finalize `HttpOnly` cookie (recommended for real `middleware.ts` protection) vs. `localStorage` + `Bearer` header before wiring `/login` and `/register`.
2. **Refresh / revocation strategy:** Confirm whether 7-day stateless JWT + client logout suffices for MVP or if refresh tokens / token revocation lists are needed later.
3. **Database-level constraints:** Decide whether to append the optional SQL `LOWER(email)` unique index and `CHECK` constraints in Section 5.3.
4. **Password field bound & cleanup:** Add `@db.VarChar(255)` on `User.passwordHash` in `backend/prisma/schema.prisma` and delete or repurpose legacy `user.controller.js` / `user.validator.js` (`syncUser`).
5. **Production origins & hardening:** Lock in exact Vercel/Render URLs, add `helmet`, and add auth endpoint rate limits before launch.

---

*Authoritative implementation references: source code (`frontend/src/`, `backend/src/`), `backend/prisma/schema.prisma`, and `backend/prisma/migrations/`.*