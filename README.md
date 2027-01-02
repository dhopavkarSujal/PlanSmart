# PlanSmart 🚀

> A modern, secure, personal productivity web application for managing tasks, notes, calendar events, daily inspiration, and personal profiles with custom database authentication.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js (REST API)
- **Database:** Neon PostgreSQL (Serverless)
- **ORM:** Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Validation:** Zod schemas & Express validation middleware
- **Authentication:** Custom Database Auth (Bcrypt password hashing, JWT session tokens)
- **Deployment:** Vercel (Frontend) & Render (Backend)

---

## 📁 Repository Structure

```text
PlanSmart/
├── README.md                 # Setup, run, and testing instructions
├── PROJECT_DETAILS.md        # Architecture, schema, design system, and routes
├── PROJECT_TRACKING.md       # Daily progress tracker aligned with Google Keep
├── .gitignore                # Root gitignore (.env, .env.local, node_modules)
│
├── backend/                  # Node.js + Express + Neon PostgreSQL API
│   ├── package.json
│   ├── prisma.config.ts      # Prisma 7 configuration (DIRECT_URL unpooled host)
│   ├── .env                  # Local backend environment variables (DATABASE_URL, DIRECT_URL, PORT)
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma models (User, Task, Note, Event, InspireItem)
│   │   └── migrations/       # Database migrations history
│   └── src/
│       ├── server.js         # Express app entry point & route mounting
│       ├── config/
│       │   └── db.js         # Prisma client with @prisma/adapter-pg driver adapter
│       ├── middleware/
│       │   ├── validate.middleware.js # Generic Zod validation middleware
│       │   └── auth.middleware.js     # Custom JWT verification middleware
│       ├── validators/       # Zod schemas (user, task, note, event, inspire, query)
│       ├── routes/           # Express route definitions (/api/users, etc.)
│       └── controllers/      # Route handler logic & database queries
│
└── frontend/                 # Next.js + React + TypeScript App Router
    ├── public/               # PlanSmart static assets
    ├── .env.local            # Local frontend environment variables
    └── src/
        ├── middleware.ts     # Next.js edge route protection middleware
        ├── lib/
        │   └── api.ts        # Centralized fetch API helper
        └── app/
            ├── layout.tsx    # Root layout shell
            ├── page.tsx      # Landing page (/)
            ├── (auth)/
            │   ├── login/
            │   │   └── page.tsx    # Custom Login form page (/login)
            │   └── register/
            │       └── page.tsx    # Custom Register form page (/register)
            └── (workspace)/
                └── dashboard/
                    └── page.tsx    # Workspace Dashboard page (/dashboard)

---

## 🔗 Documentation Links

- 🏗️ [Project Details](./PROJECT_DETAILS.md) — System architecture, database schema, authentication flow, and design system.
- 📌 [Project Tracking](./PROJECT_TRACKING.md) — Daily 2h/day progress tracker aligned with your Google Keep roadmap.

---

## 🚀 How to Start, Test & Run

### Prerequisites
Make sure you have installed:
- Node.js (v18+)
- npm or pnpm
- A Neon PostgreSQL Database Account
- A Clerk Auth Dashboard Account

### 1. Local Setup & Installation

Clone the repository:
```bash
git clone [https://github.com/dhopavkarSujal/plansmart.git](https://github.com/dhopavkarSujal/plansmart.git)
cd plansmart
```

#### Backend Setup (`/backend`)
1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file in `/backend` using the following keys:
   ```env
   PORT=5000
   FRONTEND_URL="http://localhost:3000"
   DATABASE_URL="postgresql://user:password@ep-floral-haze-br6catv6-pooler.c-6.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgresql://user:password@ep-floral-haze-br6catv6.c-6.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   JWT_SECRET="your_custom_jwt_secret_key_here"
   ```
3. **Prisma Setup, Migration & Client Generation (Step-by-Step)**
   > Run every Prisma command from inside **`/backend`** (not the project root). If npm warns about blocked install scripts for `prisma` or `@prisma/engines`, run `npm install-scripts approve prisma`, `npm install-scripts approve @prisma/engines`, and `npm rebuild prisma @prisma/engines` first.

   **A. Configure `backend/prisma.config.ts` (Migrations Config)**
   Ensure only **one** Prisma config file exists (`prisma.config.ts` or `prisma7.config.ts`), pointing migrations to your unpooled `DIRECT_URL`:
   ```ts
   import "dotenv/config";
   import { defineConfig, env } from "prisma/config";

   export default defineConfig({
     schema: "prisma/schema.prisma",
     migrations: {
       path: "prisma/migrations",
     },
     datasource: {
       url: env("DIRECT_URL"),
     },
   });
   ```

   **B. Create or Modify `backend/prisma/schema.prisma`**
   Keep `datasource db` without a `url` line (Prisma 7 reads it from `prisma.config.ts`) and keep `provider = "prisma-client-js"` for plain JavaScript:
   ```prisma
   generator client {
     provider = "prisma-client-js"
   }

   datasource db {
     provider = "postgresql"
   }
   ```
   Edit or add your models (`User`, `Task`, `Note`, `Event`, `InspireItem`) below that header and save the file.

   **C. Format & Validate the Schema (Offline Check)**
   ```bash
   npx prisma format
   npx prisma validate
   ```
   Confirm it outputs that `prisma/schema.prisma` is valid before touching Neon.

   **D. Create & Apply the Migration to Neon**
   - **First-time setup:**
     ```bash
     npx prisma migrate dev --name init
     ```
   - **After modifying `schema.prisma` later** (use a short descriptive name, and never edit/delete already-applied migration folders):
     ```bash
     npx prisma migrate dev --name describe_your_change
     ```
   - **Optional (custom SQL):** To inspect or append custom SQL (such as `CHECK` constraints) at the bottom of `migration.sql` before applying, run:
     ```bash
     npx prisma migrate dev --create-only --name describe_your_change
     # Edit the generated prisma/migrations/<timestamp>_.../migration.sql, then apply:
     npx prisma migrate dev
     ```

   **E. Generate the Prisma Client (Required Manually in Prisma 7)**
   Prisma 7 does **not** run `generate` automatically after `migrate dev`, so always run it after creating or modifying the schema:
   ```bash
   npx prisma generate
   ```
   This rebuilds `node_modules/@prisma/client` so your Express backend sees every updated model and column.

   **F. Verify Database Sync & Inspect Tables**
   ```bash
   npx prisma migrate status
   npx prisma studio
   ```
   - `migrate status` should report **`Database schema is up to date!`** and show your **unpooled** Neon hostname (no `-pooler`).
   - `prisma studio` opens a browser viewer to verify all 5 tables (`users`, `tasks`, `notes`, `events`, `inspire_items`). Press `Ctrl + C` to close Studio.

   **G. Verify Runtime Client (`backend/src/config/db.js`)**
   Confirm `db.js` connects using the `@prisma/adapter-pg` driver adapter with your pooled runtime `DATABASE_URL`:
   ```js
   import "dotenv/config";
   import { PrismaClient } from "@prisma/client";
   import { PrismaPg } from "@prisma/adapter-pg";

   const adapter = new PrismaPg({
     connectionString: process.env.DATABASE_URL,
   });

   const prisma = new PrismaClient({ adapter });

   export default prisma;
   ```
   Restart `npm run dev` whenever you modify `schema.prisma` and regenerate the client.

   *(Git reminder: **Push** `prisma/schema.prisma`, `prisma/migrations/`, `prisma.config.ts`, and `src/config/db.js`. **Never push** `backend/.env`, `node_modules/@prisma/client`, or live DB exports.)*
4. Start the Express backend server:
   ```bash
   npm run dev
   ```

#### Frontend Setup (`/frontend`)
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env.local` file in `/frontend` using the following keys:
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:5000/api"
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```

### 2. Testing & Verification

- **Frontend App:** 
Landing Page: Open http://localhost:3000 in your browser.
- **Auth Flow:** Custom Auth UI: Visit http://localhost:3000/register and http://localhost:3000/login to test custom input form pages.
- **Backend Health Check:** `GET http://localhost:5000/api/plansmart` to confirm the Express backend returns {"status":"ok","service":"PlanSmart API"}.