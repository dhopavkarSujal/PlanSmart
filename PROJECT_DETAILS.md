# PlanSmart — Project Details

## Overview
**PlanSmart** is a full-stack personal productivity and regular-based tracking web application designed with a clean, soft minimalist interface. It helps users manage daily tasks, quick notes, calendar events, and personal inspiration in one calm workspace.

## Core Features
- **Public Landing Page (`/`)**: Premium showcase with feature bento grid, how-it-works flow, `About`, and `Contact` pages.
- **Authentication (`/login`, `/register`)**: Secure user registration and login redirecting to the personal workspace.
- **Dashboard (`/dashboard`)**: Unified overview displaying KPI summary cards, calendar & upcoming events, priority tasks, pinned notes, and daily inspiration.
- **Tasks (`/tasks`)**: Create, edit, filter, prioritize, and complete daily tasks.
- **Notes (`/notes`)**: Quick-capture notes with titles, tags, and pinning.
- **Calendar (`/calendar`)**: Monthly/agenda view for scheduling and tracking upcoming events.
- **Inspire (`/inspire`)**: Daily motivational quotes and personal vision/goal cards.
- **Profile (`/profile`)**: User preferences, account settings, and theme toggle.

## Tech Stack
| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, Next.js (App Router / route handling) |
| **Backend** | Node.js, Express.js (REST API) |
| **Database** | PostgreSQL hosted on **Neon** (Serverless Postgres) |
| **Deployment** | **Vercel** (Frontend) + Backend API Host |

## Database Schema (Neon PostgreSQL)
Planned relational tables:

- **`users`**: `id (UUID, PK)`, `name`, `email (UNIQUE)`, `password_hash`, `avatar_url`, `created_at`
- **`tasks`**: `id (UUID, PK)`, `user_id (FK -> users.id)`, `title`, `priority (low/medium/high)`, `is_completed`, `due_date`, `created_at`
- **`notes`**: `id (UUID, PK)`, `user_id (FK -> users.id)`, `title`, `content`, `is_pinned`, `updated_at`
- **`events`**: `id (UUID, PK)`, `user_id (FK -> users.id)`, `title`, `description`, `start_time`, `end_time`, `color`
- **`inspire_items`**: `id (UUID, PK)`, `user_id (FK -> users.id)`, `quote`, `author`, `goal_text`, `created_at`

## Design System
- **Canvas Background**: `#F8FAFC` (Slate 50)
- **Card Surface**: `#FFFFFF` with `1px solid #E2E8F0` border
- **Primary Accent**: `#4F46E5` (Indigo 600)
- **Secondary Accent**: `#8B5CF6` (Violet 500)
- **Typography**: Inter / Plus Jakarta Sans

## Environment Variables
Create a `.env` file (never commit real values):
```env
DATABASE_URL="postgresql://<user>:<password>@<neon-host>/<db>?sslmode=require"
JWT_SECRET="your_jwt_secret"
NEXT_PUBLIC_API_URL="http://localhost:5000/api"