# T-Biz — Multi-Institution Management Web & Android App

> Built for **Temesgen** to manage his Computer School, Music School, and Beauty Salon.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript 6 + Vite 8 |
| Styling | TailwindCSS v4 |
| Routing | React Router v7 |
| Data fetching | TanStack Query v5 (React Query) |
| State | Zustand |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL + Auth + RLS + RPC) |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |
| i18n | i18next (English + Amharic) |
| Mobile | Capacitor v7 (Android) |

## Features

### Computer & Music Schools (Yabok School)
- Register students across Computer, Keyboard, Guitar, and Kirar courses
- Record monthly fee payments and track payment history
- Track overdue students (30+ days since last payment or enrollment)
- Manage school instructors/employees and school stock & supplies
- Monthly & course-level financial and enrollment analytics

### Beauty Salon
- Manage salon employees and link login accounts
- Role-based permissions (`owner`, `salon_employee`, `school_employee`, plus per-employee `can_manage_stock` and `can_manage_school` grants)
- Employees log daily income with material usage and atomic stock deduction
- Stock management with low-stock alerts, restocking, and audit trail
- Monthly income & stock reports

### Accessibility & Preferences
- English / Amharic language switcher
- Light / Dark theme
- Adjustable text scaling (`A`, `A+`, `A++`), bold text mode, and high-contrast mode

## Project Structure

```text
T-Biz/
├── android/                     # Capacitor Android project
├── scripts/                     # Admin/migration scripts (require env vars)
├── src/
│   ├── lib/                     # supabase.ts, i18n.ts, date.ts, routes.ts
│   ├── types/                   # TypeScript interfaces
│   ├── stores/                  # Zustand stores (auth, locale, theme, a11y)
│   ├── hooks/                   # Domain-split React Query hooks + useData.ts facade
│   ├── components/              # Shared UI (Navbar, BackButton, Feedback, ConfirmDialog, icons)
│   └── pages/
│       ├── school/              # School hub, students, payments, overdue, employees, stock, history
│       └── salon/               # Salon hub, employees, income, stock, history
├── supabase_schema.sql          # Full PostgreSQL schema, RLS policies & atomic RPCs (v2.3)
├── capacitor.config.ts
├── vite.config.ts
└── package.json
```

## Getting Started

### 1. Set up Supabase
- Create a Supabase project and go to **SQL Editor → New Query**
- Run `supabase_schema.sql` to create all tables, views, triggers, RLS policies, and RPCs
- Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Create your owner account in Supabase Authentication and set `role = 'owner'` in `public.profiles`

### 2. Run locally
```bash
npm install
npm run dev
```
Open **http://localhost:5173**

### 3. Lint & Build
```bash
npm run lint
npm run build
```

### 4. Android (Capacitor)
```bash
npm run build:android
```
