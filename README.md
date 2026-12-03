# MindSafe — AI-Powered Dynamic Mental Health Monitoring System

> **Next.js 15 + Node.js + TypeScript + MongoDB (Mongoose / Atlas)**

MindSafe tracks, assesses, and supports victims through prolonged legal proceedings. It combines a Victim Mobile App and a Counsellor Web Dashboard in a single full-stack Next.js App Router application backed by MongoDB Atlas.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Backend Runtime:** Node.js Next.js Route Handlers (`/api/v1/*`)
- **Database & ODM:** MongoDB (MongoDB Atlas) with Mongoose 8
- **Authentication & Validation:** JWT (`jsonwebtoken`), `bcryptjs`, `zod`
- **Styling & UI:** Tailwind CSS v4, Recharts, Lucide React

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts                     # GET /api/health
│   │   └── v1/
│   │       ├── auth/{login,me}/route.ts        # Counsellor JWT auth
│   │       ├── dashboard/summary/route.ts      # Live KPI metrics
│   │       ├── cases/...                       # Cases, status, escalate, notes, hearings, analytics, explanation
│   │       ├── alerts/...                      # List, acknowledge, resolve, dismiss
│   │       └── users/[userId]/...              # Profile, consent, check-ins, voice-check-ins, trajectory, notifications
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/                                 # Design system components
├── dashboard/                                  # Counsellor Web Dashboard
├── mobile/                                     # Victim Mobile App & Calming/Grounding Toolkit
├── lib/
│   ├── mongodb.ts                              # Cached Mongoose connection
│   ├── auth.ts                                 # JWT & counsellor/case authorization helpers
│   ├── riskEngine.ts                           # Deterministic baseline, temporal, alert & explainability engine
│   └── checkInService.ts                       # Shared check-in persistence & alert triggers
├── models/                                     # Mongoose schemas (Counsellor, User, Case, CheckIn, Alert, CaseNote, Hearing, Notification, ConsentLog)
├── scripts/seed.ts                             # MongoDB Atlas demo data seeder
└── services/                                   # Typed frontend API clients (Axios)
```

---

## Setup Instructions

### 1. Configure Environment Variables
Copy `.env.example` to `.env.local` and set your **MongoDB Atlas** connection string and JWT secret:

```bash
cp .env.example .env.local
```

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mindsafe?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-secure-random-string
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_API_BASE_URL=/api/v1
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Seed MongoDB Atlas with Demo Data
```bash
npm run seed
```
Demo counsellor credentials created by the seeder:
- **Email:** `dr.meera.iyer@wcd.gov.in`
- **Password:** `password123`

### 4. Run Locally
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js development server (`http://localhost:3000`) |
| `npm run build` | Build production Next.js bundle |
| `npm run start` | Serve production build |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run TypeScript risk engine unit tests |
| `npm run seed` | Seed MongoDB with demo counsellor, cases, alerts, hearings, and notifications |
