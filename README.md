# PlanSmart 🚀

> A modern, secure, personal productivity web application for managing tasks, notes, calendar events, daily inspiration, and personal profiles.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js (REST API)
- **Database:** Neon PostgreSQL (Serverless)
- **ORM:** Prisma
- **Authentication:** Clerk Auth
- **Deployment:** Vercel (Frontend) & Render (Backend)

---

## 📁 Repository Structure

```text
PlanSmart/
├── PROJECT_DETAILS.md    # Architecture design, database schema & endpoints
├── PROJECT_TRACKING.md   # Daily development roadmap & progress checklist
├── README.md             # High-level overview & setup guide
├── .gitignore            # Root gitignore
├── backend/              # Express REST API (Node.js + Prisma)
└── frontend/             # Next.js web application
```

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
   DATABASE_URL="postgresql://user:password@neon-host/dbname?sslmode=require"
   CLERK_PUBLISHABLE_KEY="pk_test_..."
   CLERK_SECRET_KEY="sk_test_..."
   ```
3. Run Prisma database migrations:
   ```bash
   npx prisma migrate dev --name init
   ```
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
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
   CLERK_SECRET_KEY="sk_test_..."
   NEXT_PUBLIC_API_URL="http://localhost:5000/api"
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```

### 2. Testing & Verification

- **Frontend App:** Open `http://localhost:3000` to access the Landing page.
- **Auth Flow:** Navigate to `/register` or `/login` to test Clerk sign-up and authentication redirects.
- **Backend Health Check:** Test API connection by calling `GET http://localhost:5000/api/plansmart`.