# T-Biz — Multi-Institution Management Web App

> Built for **Temesgen** to manage his Computer School, Music School, and Beauty Salon.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | TailwindCSS v4 |
| Routing | React Router v6 |
| Data fetching | TanStack Query (React Query) |
| State | Zustand |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |
| i18n | i18next (English 🇬🇧 + Amharic 🇪🇹) |

## Features

### 🏫 Computer School
- Register students with monthly fee
- Record monthly payments
- View overdue students (not paid in 30+ days)

### 🎵 Music School
- Keyboard, Guitar, Kirar courses
- Same student + payment tracking

### 💅 Beauty Salon
- Manage employees
- Each employee logs their daily income
- Owner views income reports by month
- Stock management with low-stock alerts
- Role-based access (owner vs employee)

## Project Structure

```
T-Biz/
├── src/
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client
│   │   └── i18n.ts              # EN + Amharic translations
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── stores/
│   │   └── index.ts             # Zustand (auth + locale)
│   ├── hooks/
│   │   └── useData.ts           # All React Query data hooks
│   ├── components/
│   │   └── shared/
│   │       ├── Navbar.tsx       # Top nav with language toggle
│   │       └── Feedback.tsx     # Spinner, Error, Empty state
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── OwnerDashboard.tsx
│   │   ├── EmployeeHome.tsx
│   │   ├── school/
│   │   │   ├── StudentListPage.tsx
│   │   │   ├── RegisterStudentPage.tsx
│   │   │   ├── StudentDetailPage.tsx
│   │   │   ├── RecordPaymentPage.tsx
│   │   │   └── OverdueStudentsPage.tsx
│   │   └── salon/
│   │       ├── EmployeeListPage.tsx
│   │       ├── EmployeeFormPage.tsx
│   │       ├── EmployeeDetailPage.tsx
│   │       ├── IncomeReportPage.tsx
│   │       ├── WriteDailyIncomePage.tsx
│   │       ├── StockListPage.tsx
│   │       └── StockFormPage.tsx
│   ├── App.tsx                  # Router + Auth guard
│   ├── main.tsx
│   └── index.css                # Tailwind + global styles
├── public/
├── supabase_schema.sql          # Run this in Supabase SQL Editor
├── index.html
├── vite.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### 1. Set up Supabase
- Go to your Supabase project → SQL Editor
- Run `supabase_schema.sql` to create all tables
- Create owner account: Authentication → Invite User → set role = 'owner' in profiles table

### 2. Run locally
```bash
npm install
npm run dev
```
Open: **http://localhost:5173**

### 3. View on phone (same Wi-Fi)
```bash
npm run dev -- --host
```

### 4. Build for production
```bash
npm run build
```

## Deployment (Vercel — Free)
```bash
npx vercel
```
