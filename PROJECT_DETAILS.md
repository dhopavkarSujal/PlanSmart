# PlanSmart — Project Details 🏗️

## 🎯 Project Overview

**PlanSmart** is a personal productivity web application built for regular-based tracking. It helps users manage their tasks, quick notes, calendar events, daily inspiration/goals, and personal profiles in a clean, secure workspace.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS | Responsive web UI & client routing |
| **Authentication** | Clerk Auth | User registration, login, email verification, password reset, sessions & JWTs |
| **Backend** | Node.js + Express.js | REST APIs, token verification, validation, business logic |
| **Database** | Neon PostgreSQL | Serverless relational database |
| **ORM** | Prisma | Type-safe database queries, models & migrations |
| **Validation** | Zod | Request payload validation |
| **Testing** | Postman | API endpoint testing |
| **Deployment** | Vercel (Frontend) & Render (Backend) | Production hosting |

---

## 🏛️ System Architecture

PlanSmart uses a decoupled architecture where **identity management** (Clerk) is cleanly separated from **application data** (Neon PostgreSQL).

```text
[ Browser / Mobile Browser ]
            │
            ├── Auth Session / Login ──► [ Clerk Authentication ]
            │                                  │ (Issues JWT)
            ▼                                  ▼
   [ Next.js Frontend ] ── Bearer Token ──► [ Express.js REST API ]
                                               │ (Verifies JWT & user_id)
                                               ▼
                                          [ Prisma ORM ]
                                               │
                                               ▼
                                       [ Neon PostgreSQL ]
```

### Authentication & Request Flow
1. User opens PlanSmart and clicks **Register** or **Log In**.
2. Clerk handles account creation, email verification, password reset, and session management.
3. Next.js obtains a session token (JWT) for the Express API.
4. Express verifies the JWT using Clerk's server-side verification middleware.
5. Express maps the Clerk user ID (`clerk_user_id`) to the internal PlanSmart database user ID (`users.id`).
6. Prisma executes database queries strictly scoped to that internal `user_id`.
7. **Security Rule:** Never trust a `user_id` supplied by the frontend. Always derive the authenticated identity from the verified Clerk token.

---

## 🗄️ Database Schema (Neon PostgreSQL + Prisma)

Because Clerk manages authentication and passwords, there is **no `password_hash` column** in the `users` table.

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id           String        @id @default(uuid())
  clerkUserId  String        @unique @map("clerk_user_id")
  name         String?
  email        String        @unique
  avatarUrl    String?       @map("avatar_url")
  createdAt    DateTime      @default(now()) @map("created_at")

  tasks        Task[]
  notes        Note[]
  events       Event[]
  inspireItems InspireItem[]

  @@map("users")
}

model Task {
  id          String    @id @default(uuid())
  userId      String    @map("user_id")
  title       String
  priority    String    @default("medium") // low, medium, high
  isCompleted Boolean   @default(false) @map("is_completed")
  dueDate     DateTime? @map("due_date")
  createdAt   DateTime  @default(now()) @map("created_at")

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("tasks")
}

model Note {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  title     String
  content   String
  isPinned  Boolean  @default(false) @map("is_pinned")
  updatedAt DateTime @updatedAt @map("updated_at")

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("notes")
}

model Event {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  title       String
  description String?
  startTime   DateTime @map("start_time")
  endTime     DateTime @map("end_time")
  color       String?  @default("#4F46E5")

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("events")
}

model InspireItem {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  quote     String
  author    String
  goalText  String?  @map("goal_text")
  createdAt DateTime @default(now()) @map("created_at")

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("inspire_items")
}
```

---

## 🎨 Visual Identity & Design System

- **Style:** Soft Minimalist (mobile-app-like responsiveness)
- **Canvas Background:** `#F8FAFC` (Slate 50)
- **Surface / Cards:** `#FFFFFF` with `1px solid #E2E8F0` border and subtle drop shadow
- **Primary Brand Accent:** `#4F46E5` (Indigo 600)
- **Secondary Accent:** `#8B5CF6` (Violet 500)
- **Typography:** Inter / Plus Jakarta Sans
- **Text Hierarchy:** `#0F172A` (headings), `#334155` (body), `#64748B` (muted labels/dates)
- **Corner Radius:** `16px` cards, `10px` buttons/inputs, `9999px` badges/avatars
- **Layout:** `260px` persistent desktop sidebar, bottom navigation bar on mobile