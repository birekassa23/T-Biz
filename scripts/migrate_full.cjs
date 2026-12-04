// migrate_full.js — Creates all T-Biz tables using Supabase service role
// Strategy: Use supabase-js admin API to bootstrap, then run schema

const { createClient } = require('@supabase/supabase-js');

const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_KEY;
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF;

if (!SERVICE_KEY || !PROJECT_REF) {
  console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_PROJECT_REF environment variable.');
  process.exit(1);
}

const supabase = createClient(
  `https://${PROJECT_REF}.supabase.co`,
  SERVICE_KEY,
  { auth: { persistSession: false } }
);


// Run SQL via Supabase's internal API (used by Studio)
async function runSQL(sql, label = '') {
  const r = await fetch(
    `https://${PROJECT_REF}.supabase.co/rest/v1/rpc/execute_sql`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'apikey': SERVICE_KEY,
        'Prefer': 'return=representation',
      },
      body: JSON.stringify({ sql }),
    }
  );
  const _body = await r.text();

  if (r.ok) {
    console.log(`✅ ${label}`);
  } else {
    // Try alternate endpoint
    const r2 = await fetch(
      `https://api.supabase.io/v1/projects/${PROJECT_REF}/database/query`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SERVICE_KEY}`,
        },
        body: JSON.stringify({ query: sql }),
      }
    );
    const body2 = await r2.text();
    console.log(`${r2.ok ? '✅' : '❌'} ${label}: ${body2.slice(0,150)}`);
  }
}

const SCHEMA_STEPS = [
  {
    label: 'Enable UUID extension',
    sql: `create extension if not exists "uuid-ossp";`
  },
  {
    label: 'Create profiles table',
    sql: `
      create table if not exists public.profiles (
        id           uuid primary key references auth.users(id) on delete cascade,
        full_name    text not null,
        role         text not null check (role in ('owner','salon_employee')),
        employee_id  uuid,
        created_at   timestamptz default now()
      );
    `
  },
  {
    label: 'Create students table',
    sql: `
      create table if not exists public.students (
        id            uuid primary key default uuid_generate_v4(),
        full_name     text not null,
        phone         text,
        course        text not null check (course in ('computer','keyboard','guitar','kirar')),
        monthly_fee   numeric(10,2) not null default 0,
        enrolled_date date not null default current_date,
        is_active     boolean not null default true,
        notes         text,
        created_at    timestamptz default now()
      );
    `
  },
  {
    label: 'Create payments table',
    sql: `
      create table if not exists public.payments (
        id              uuid primary key default uuid_generate_v4(),
        student_id      uuid not null references public.students(id) on delete cascade,
        amount          numeric(10,2) not null,
        payment_date    date not null default current_date,
        month_paid_for  text not null,
        notes           text,
        created_at      timestamptz default now()
      );
    `
  },
  {
    label: 'Create employees table',
    sql: `
      create table if not exists public.employees (
        id          uuid primary key default uuid_generate_v4(),
        full_name   text not null,
        phone       text,
        hire_date   date not null default current_date,
        is_active   boolean not null default true,
        created_at  timestamptz default now()
      );
    `
  },
  {
    label: 'Create daily_income table',
    sql: `
      create table if not exists public.daily_income (
        id           uuid primary key default uuid_generate_v4(),
        employee_id  uuid not null references public.employees(id) on delete cascade,
        date         date not null default current_date,
        amount       numeric(10,2) not null,
        notes        text,
        created_at   timestamptz default now()
      );
    `
  },
  {
    label: 'Create stock_items table',
    sql: `
      create table if not exists public.stock_items (
        id                   uuid primary key default uuid_generate_v4(),
        name                 text not null,
        quantity             numeric(10,2) not null default 0,
        unit                 text not null default 'pcs',
        low_stock_threshold  numeric(10,2) not null default 5,
        updated_at           timestamptz default now(),
        created_at           timestamptz default now()
      );
    `
  },
];

async function verifyTables() {
  const tables = ['profiles','students','payments','employees','daily_income','stock_items'];
  console.log('\n--- Verifying tables ---');
  for (const t of tables) {
    const { error } = await supabase.from(t).select('id').limit(1);
    console.log(`${error ? '❌' : '✅'} ${t}${error ? ' — ' + error.message : ''}`);
  }
}

async function main() {
  console.log('🚀 Running T-Biz schema migration...\n');
  for (const step of SCHEMA_STEPS) {
    await runSQL(step.sql, step.label);
  }
  await verifyTables();
}

main().catch(console.error);
