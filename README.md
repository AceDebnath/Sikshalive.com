# SikshaLive — Hybrid EdTech Platform

SikshaLive blends **Coursera-style structured progression, timed anti-cheat assessments, and cryptographically verifiable certificates** with **Physics Wallah-style live Microsoft Teams batches, low-bandwidth PDF notes, and optional Cloudflare Stream DRM lectures**.

## Architecture Highlights

- **Dual Delivery Modes**:
  - `TEAMS_ONLY`: Zero video uploads required—live Microsoft Teams sessions, check-ins, and downloadable S3/CloudFront PDFs.
  - `RECORDED_AND_LIVE`: Cloudflare Stream adaptive HLS lectures with local RS256 2-hour signed playback tokens + weekly Teams live classes.
- **Strict 4-Layer Backend**: Route Handlers (`src/app/api/**`) → Domain Services (`src/services/*.service.ts`) → Cloud Adapters (`cloudflare-stream.service.ts`, `s3-storage.service.ts`) → Prisma ORM (`src/lib/prisma.ts`).
- **Modular Admin Studio**: Split into 12+ focused components (`src/components/admin/studio/*`) with ESLint-enforced `max-lines: 250`, zero Prisma imports in React components, and zero `any`.

---

## Local Setup & Run Guide

### Prerequisites

- **Node.js 18.18+** (or Node.js 20 LTS) and `npm`
- **PostgreSQL 15 or 16** (local install, Docker, or Amazon RDS / Neon / Supabase Postgres)

### 1. Install Dependencies

```bash
cd sikshalive
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `DATABASE_URL` and `JWT_SECRET` in `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sikshalive?schema=public&connection_limit=5&pool_timeout=15&connect_timeout=10"
JWT_SECRET="replace-with-a-64-char-hex-secret-generated-via-openssl-rand-hex-32"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> **Quick Postgres via Docker (optional):**
> ```bash
> docker run --name sikshalive-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sikshalive -p 5432:5432 -d postgres:16
> ```

*(AWS S3 and Cloudflare Stream keys are optional for local development—the app runs both seeded courses and all student/admin workflows locally without them. Add them when testing live S3 PDF uploads or Cloudflare Stream video uploads.)*

### 3. Push Database Schema & Run Dual-Mode Seed

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Start the Development Server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Seeded Demo Accounts

| Role | Email | Password | Default Landing |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@sikshalive.in` | `Admin@Siksha2026` | `/admin` |
| **Student** | `student@sikshalive.in` | `Student@Siksha2026` | `/dashboard` |

### Seeded Courses

1. **JEE Physics Crash Batch 2026 — Rotational Dynamics & Gravitation** (`TEAMS_ONLY`, zero videos, 3 modules, active Teams live banner, 5-question timed Final Test). Pre-enrolled for `student@sikshalive.in`.
2. **Full-Stack Cloud Engineering Bootcamp — Next.js, AWS & PostgreSQL** (`RECORDED_AND_LIVE`, 3 modules blending video + PDFs + Teams doubt session, 5-question timed Final Test).

---

## Useful Commands

```bash
npm run typecheck   # Strict TypeScript check
npm run lint        # Enforces max-lines: 250, no-explicit-any, and Prisma component boundary
npm run build       # Production Next.js build
npm run db:studio   # Open Prisma Studio GUI
```

For AWS Amplify, Amazon RDS `db.t4g.micro`, S3/CloudFront OAC, ACM SSL, and $50/$85 AWS Budgets deployment instructions, see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
