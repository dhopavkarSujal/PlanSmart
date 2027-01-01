# PlanSmart — Project Documentation

> Architecture, technology stack, application workflows, database relationships, API routes, and security rules for **PlanSmart**.

PlanSmart is a personal productivity workspace for managing tasks, notes, calendar events, goals, and user profile information. This document describes the intended system architecture and the implementation details currently defined for the project.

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
9. [Environment Configuration](#9-environment-configuration)
10. [Deployment](#10-deployment)
11. [Documentation Maintenance](#11-documentation-maintenance)

---

## 1. Project Overview

**PlanSmart** is a full-stack personal productivity application that brings everyday planning tools into one workspace.

### Core features

- **Dashboard:** A central overview of the user's productivity data.
- **Tasks:** Create, update, organize, and complete tasks.
- **Notes:** Create and manage notes, including Markdown content and pinned notes.
- **Calendar:** Manage scheduled events and all-day entries.
- **Inspire:** Store motivational quotes and personal goals.
- **Profile:** Manage account details and profile information.
- **Authentication:** Register and log in using application-managed credentials.

### Architecture summary

PlanSmart uses a custom authentication system. The backend hashes passwords with **bcrypt**, issues **JSON Web Tokens (JWTs)**, and stores application data in **Neon PostgreSQL**. The Express API uses **Prisma 7** for database access and **Zod** for request validation.

The frontend and backend are separate application layers:

- The **Next.js frontend** handles pages, UI state, and API requests.
- The **Express backend** handles authentication, validation, authorization, and business logic.
- **Neon PostgreSQL** stores user accounts and productivity data.

---

## 2. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend framework | Next.js 16, React, TypeScript | App Router, page rendering, routing, and typed frontend code |
| Routing | Next.js App Router | File-based routes and route groups such as `(auth)` and `(workspace)` |
| Styling | Tailwind CSS | Responsive layouts and reusable styling utilities |
| Icons | Lucide Icons | Consistent interface icons |
| Backend runtime | Node.js | Runs the backend application |
| Backend framework | Express.js | REST API, middleware, routes, and controllers |
| Database | Neon PostgreSQL | Persistent relational data storage |
| ORM | Prisma 7 | Type-safe database access and schema migrations |
| PostgreSQL adapter | `@prisma/adapter-pg` | Connects Prisma to PostgreSQL through the Node.js driver adapter |
| Authentication | Bcrypt + JWT | Password hashing and token-based authentication |
| Request validation | Zod | Validates request bodies, route parameters, and query strings |
| Frontend hosting | Vercel | Deployment target for the Next.js application |
| Backend hosting | Render | Deployment target for the Express API |

### Database connection strategy

The application uses two PostgreSQL connection strings:

| Variable | Connection type | Intended use |
|---|---|---|
| `DATABASE_URL` | Pooled connection | Runtime application queries |
| `DIRECT_URL` | Direct, unpooled connection | Database schema and migration operations |

Keep the pooled and direct connection responsibilities separate in the Prisma configuration and deployment environment.

---

## 3. System Architecture

### 3.1 High-level architecture

The browser uses the Next.js application. The frontend API client sends HTTP requests to the Express REST API. The backend validates requests, authenticates protected requests, executes controller logic, and accesses PostgreSQL through Prisma.

```mermaid
flowchart TB
    Browser["Client Browser"]

    subgraph Frontend["Frontend — Next.js 16"]
        App["Next.js App Router"]
        Public["Public Pages<br/>Landing · Login · Register"]
        Workspace["Protected Workspace<br/>Dashboard · Tasks · Notes · Calendar · Inspire · Profile"]
        ApiClient["API Client<br/>lib/api.ts"]
        App --> Public
        App --> Workspace
        Public --> ApiClient
        Workspace --> ApiClient
    end

    subgraph Backend["Backend — Node.js + Express"]
        Entry["Express API"]
        Common["CORS + JSON Body Parsing"]
        Router["API Router"]
        Validate["Zod Validation Middleware"]
        AuthGate{"Authentication required?"}
        Auth["JWT Authentication Middleware"]
        Controllers["Controllers<br/>Auth · User · Task · Note · Event · Inspire"]
        Entry --> Common --> Router --> Validate --> AuthGate
        AuthGate -- "Yes" --> Auth
        AuthGate -- "No" --> Controllers
        Auth --> Controllers
    end

    subgraph Data["Data Layer"]
        Prisma["Prisma 7 ORM<br/>PostgreSQL Driver Adapter"]
        Pooled["DATABASE_URL<br/>Pooled connection"]
        Direct["DIRECT_URL<br/>Direct connection for migrations"]
        DB[("Neon PostgreSQL")]
        Prisma --> Pooled --> DB
        Direct -. "Migration tooling" .-> DB
    end

    Browser --> App
    ApiClient -- "HTTPS · REST · JSON<br/>Bearer JWT for protected requests" --> Entry
    Controllers --> Prisma
```

### 3.2 Backend request lifecycle

A typical API request follows this sequence:

1. Express receives the HTTP request.
2. CORS and JSON body-parsing middleware process the request.
3. The API router selects the matching route.
4. Zod validates the request payload, parameters, or query values.
5. Protected routes pass through JWT authentication middleware.
6. The controller performs the requested operation.
7. Prisma executes the database query.
8. The API returns a JSON response to the frontend.

Authentication middleware is applied to protected endpoints. Public endpoints such as registration, login, and the health check do not require an existing JWT.

### 3.3 Frontend routing structure

The frontend uses the Next.js App Router. Route groups such as `(auth)` and `(workspace)` organize related pages without adding those group names to the browser URL.

For example:

- `src/app/(auth)/login/page.tsx` maps to `/login`.
- `src/app/(workspace)/tasks/page.tsx` maps to `/tasks`.

---

## 4. Application Workflows

### 4.1 User registration

The registration workflow validates the submitted details, checks whether the email is already registered, hashes the password, creates the user, and issues a JWT.

```mermaid
flowchart TD
    A["User submits registration form"] --> B["Frontend sends POST /api/auth/register"]
    B --> C["Validate request with registerSchema"]
    C --> D{"Request valid?"}
    D -- "No" --> E["Return validation error"]
    D -- "Yes" --> F["Check email uniqueness in PostgreSQL"]
    F --> G{"Email already exists?"}
    G -- "Yes" --> H["Return conflict response"]
    G -- "No" --> I["Hash password with bcrypt<br/>10 salt rounds"]
    I --> J["Create user record with UUID"]
    J --> K["Sign JWT containing user ID"]
    K --> L["Return authentication response"]
    L --> M["Frontend establishes the user session"]
    M --> N["Navigate to /dashboard"]
```

**Registration endpoint:** `POST /api/auth/register`

**Request fields:** `name`, `email`, and `password`.

The password must be hashed on the backend. A plaintext password must never be stored in the database.

### 4.2 User login

```mermaid
flowchart TD
    A["User submits login form"] --> B["Frontend sends POST /api/auth/login"]
    B --> C["Validate request with loginSchema"]
    C --> D{"Request valid?"}
    D -- "No" --> E["Return validation error"]
    D -- "Yes" --> F["Find user by email"]
    F --> G{"User exists?"}
    G -- "No" --> H["Return authentication error"]
    G -- "Yes" --> I["Compare submitted password with bcrypt hash"]
    I --> J{"Password matches?"}
    J -- "No" --> H
    J -- "Yes" --> K["Sign JWT containing user ID"]
    K --> L["Return authentication response"]
    L --> M["Frontend establishes the user session"]
    M --> N["Navigate to /dashboard"]
```

**Login endpoint:** `POST /api/auth/login`

The API should return a generic authentication error for invalid credentials rather than revealing whether a particular email address is registered.

### 4.3 Accessing protected workspace data

Protected requests include the JWT in the `Authorization` header. The backend verifies the token and uses the authenticated user ID to scope database operations.

```mermaid
flowchart TD
    A["User opens a protected page"] --> B["Frontend API client creates request"]
    B --> C["Attach Authorization: Bearer <token>"]
    C --> D["Express receives API request"]
    D --> E["Zod validates request data"]
    E --> F["JWT middleware verifies signature"]
    F --> G{"Token valid and usable?"}
    G -- "No" --> H["Reject request"]
    G -- "Yes" --> I["Read user ID from token payload"]
    I --> J["Attach user ID to req.userId"]
    J --> K["Controller runs user-scoped Prisma query"]
    K --> L["Return only the user's authorized data"]
```

Example task query:

```ts
prisma.task.findMany({
  where: { userId: req.userId },
});
```

For updates and deletes, scope the query by both the record ID and the authenticated user ID. This prevents one user from modifying another user's records by guessing or supplying a record ID.

---

## 5. Database Design

PlanSmart uses **UUID primary keys** for its main entities. Each productivity record belongs to a user through a foreign key. User deletion is configured to cascade to related records (`ON DELETE CASCADE`).

### 5.1 Entity relationship diagram

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    USERS ||--o{ NOTES : owns
    USERS ||--o{ EVENTS : owns
    USERS ||--o{ INSPIRE_ITEMS : owns

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string name
        string avatar_url
        datetime created_at
        datetime updated_at
    }

    TASKS {
        uuid id PK
        uuid user_id FK
        string title
        string priority
        boolean is_completed
        datetime due_date
        datetime completed_at
    }

    NOTES {
        uuid id PK
        uuid user_id FK
        string title
        text content
        boolean is_pinned
        datetime updated_at
    }

    EVENTS {
        uuid id PK
        uuid user_id FK
        string title
        text description
        datetime start_time
        datetime end_time
        boolean is_all_day
        string color
    }

    INSPIRE_ITEMS {
        uuid id PK
        uuid user_id FK
        text quote
        string author
        text goal_text
        datetime created_at
    }
```

### 5.2 Table overview

| Table | Purpose | Important fields |
|---|---|---|
| `users` | Account identity and authentication | `id`, `email` (unique), `password_hash`, `name`, `avatar_url`, timestamps |
| `tasks` | Task and to-do management | `id`, `user_id`, `title`, `priority`, `is_completed`, `due_date`, `completed_at` |
| `notes` | Markdown notes and pinned notes | `id`, `user_id`, `title`, `content`, `is_pinned`, `updated_at` |
| `events` | Calendar and schedule entries | `id`, `user_id`, `title`, `description`, `start_time`, `end_time`, `is_all_day`, `color` |
| `inspire_items` | Motivational quotes and goal tracking | `id`, `user_id`, `quote`, `author`, `goal_text`, `created_at` |

### 5.3 Relationship rules

- One user can own multiple tasks, notes, events, and inspiration records.
- Every child record must reference its owner through `user_id`.
- The `users.email` field must be unique.
- Deleting a user should cascade to the user's dependent records.
- Application queries must enforce ownership at the database-query level, not only in the frontend.

> **Schema note:** This is an architectural summary, not a substitute for the Prisma schema. Keep field types, optionality, defaults, indexes, and relation names synchronized with the actual Prisma schema and migrations.

---

## 6. Application Routes

### 6.1 Frontend routes

All paths below are public-facing URLs. The route-group names in parentheses are folder-organization details and do not appear in the URL.

| URL | App Router file | Access | Purpose |
|---|---|---|---|
| `/` | `src/app/page.tsx` | Public | Landing page |
| `/login` | `src/app/(auth)/login/page.tsx` | Public | User login |
| `/register` | `src/app/(auth)/register/page.tsx` | Public | User registration |
| `/dashboard` | `src/app/(workspace)/dashboard/page.tsx` | Protected | Workspace overview |
| `/tasks` | `src/app/(workspace)/tasks/page.tsx` | Protected | Task management |
| `/notes` | `src/app/(workspace)/notes/page.tsx` | Protected | Notes editor and notes list |
| `/calendar` | `src/app/(workspace)/calendar/page.tsx` | Protected | Calendar and event planning |
| `/inspire` | `src/app/(workspace)/inspire/page.tsx` | Protected | Goals and motivational content |
| `/profile` | `src/app/(workspace)/profile/page.tsx` | Protected | User profile and account settings |

### 6.2 Frontend route organization

```text
frontend/
└── src/
    └── app/
        ├── page.tsx                 # /
        ├── (auth)/
        │   ├── login/
        │   │   └── page.tsx         # /login
        │   └── register/
        │       └── page.tsx         # /register
        └── (workspace)/
            ├── dashboard/
            │   └── page.tsx         # /dashboard
            ├── tasks/
            │   └── page.tsx         # /tasks
            ├── notes/
            │   └── page.tsx         # /notes
            ├── calendar/
            │   └── page.tsx         # /calendar
            ├── inspire/
            │   └── page.tsx         # /inspire
            └── profile/
                └── page.tsx         # /profile
```

---

## 7. Backend API Reference

The following table records the endpoints currently specified for the backend. It is not intended to imply that unlisted endpoints have already been implemented.

| Method | Endpoint | Validation | Authentication | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | — | No | Check API availability |
| `POST` | `/api/auth/register` | `registerSchema` | No | Create a user and issue a JWT |
| `POST` | `/api/auth/login` | `loginSchema` | No | Verify credentials and issue a JWT |
| `GET` | `/api/users/me` | — | Yes | Get the authenticated user's profile |
| `PUT` | `/api/users/me` | `updateUserSchema` | Yes | Update profile information |
| `POST` | `/api/users/sync` | `syncUserSchema` | Yes | Synchronize user profile state |
| `GET` | `/api/tasks` | `paginationQuerySchema` | Yes | Get the authenticated user's tasks |
| `POST` | `/api/tasks` | `createTaskSchema` | Yes | Create a task |
| `PATCH` | `/api/tasks/:id` | `updateTaskSchema` | Yes | Update task fields or completion state |
| `DELETE` | `/api/tasks/:id` | `uuidParamSchema` | Yes | Delete a task |

### API coverage to complete

The architecture includes note, event, and inspiration controllers, but their endpoint definitions are not included in the supplied API inventory. Add their methods, paths, validation schemas, and authentication requirements here as those routes are finalized.

---

## 8. Security and Data Protection

### 8.1 Authentication

- Hash passwords with bcrypt before storing them.
- Use the configured bcrypt work factor; the current registration workflow specifies **10 salt rounds**.
- Sign JWTs with a secret stored outside the source code.
- Verify JWT signatures on every protected API request.
- Derive the authenticated user ID from the verified token, not from a user ID supplied by the client.

### 8.2 Authorization and data ownership

Every read, update, and delete operation on user-owned data must be scoped to the authenticated user.

Examples:

```ts
// Read only tasks owned by the authenticated user.
prisma.task.findMany({
  where: { userId: req.userId },
});

// Update a task only when it belongs to the authenticated user.
prisma.task.updateMany({
  where: {
    id: taskId,
    userId: req.userId,
  },
  data: updateData,
});
```

Use an ownership check for every resource type, including notes, events, and inspiration records.

### 8.3 Input validation

- Validate request bodies with the appropriate Zod schema.
- Validate route parameters, especially UUID-based resource IDs.
- Validate query parameters such as pagination values.
- Reject invalid input before executing database operations.
- Do not rely on frontend validation as the backend security boundary.

### 8.4 Secrets and token handling

- Keep `DATABASE_URL`, `DIRECT_URL`, and `JWT_SECRET` in environment variables.
- Do not commit `.env` or `.env.local` files.
- Ensure secret files are covered by `.gitignore`.
- Use HTTPS for production API communication.
- Define and document the JWT expiration, refresh or re-login behavior, and revocation strategy.
- Explicitly choose and document the browser token-storage mechanism. Do not leave token persistence as an undocumented implementation detail.

---

## 9. Environment Configuration

The application requires the following environment variables at minimum:

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | Backend / Prisma | Pooled Neon PostgreSQL connection |
| `DIRECT_URL` | Prisma migration tooling | Direct Neon PostgreSQL connection |
| `JWT_SECRET` | Backend | Signs and verifies JWTs |

Use separate environment values for local development and production. Never place private backend secrets in frontend-exposed variables.

---

## 10. Deployment

| Application | Platform | Deployment responsibility |
|---|---|---|
| Next.js frontend | Vercel | Build and host the frontend |
| Express backend | Render | Run and expose the REST API |
| PostgreSQL database | Neon | Host the production database |

### Production checklist

- Configure the production frontend API base URL.
- Configure backend environment variables in the hosting platform.
- Set the backend CORS allowlist to the deployed frontend origin.
- Use HTTPS between the frontend and backend.
- Run database migrations against the intended production database.
- Confirm the backend uses the pooled connection for runtime queries and the direct connection for migration operations.
- Verify authentication, protected routes, and user-level data isolation in the deployed environment.

---

## 11. Documentation Maintenance

Update this document whenever the implementation changes in a way that affects architecture or project behavior.

- **Frontend routes:** Update the route table and route tree when pages are added, removed, or moved.
- **API endpoints:** Record each new endpoint, HTTP method, validation schema, and authentication requirement.
- **Database:** Update the ER diagram and table summary when Prisma models or migrations change.
- **Authentication:** Document changes to password hashing, JWT claims, token expiration, storage, refresh, or revocation.
- **Infrastructure:** Update connection and deployment details when hosting or database configuration changes.

### Implementation details to keep explicit

The supplied project specification does not define every operational detail. Keep these decisions aligned with the actual code and document them when finalized:

1. JWT expiration and refresh/revocation behavior.
2. Browser-side JWT storage and session restoration behavior.
3. Complete API coverage for notes, events, and inspiration items.
4. Full Prisma model definitions, including field types, defaults, optional fields, and indexes.
5. Production CORS origins and frontend/backend environment-variable names.

---

**Document purpose:** Maintain a readable, implementation-aligned overview of PlanSmart's architecture and workflows. The source code, Prisma schema, and database migrations remain the authoritative implementation references.
