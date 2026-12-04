// run_schema.cjs — Runs full T-Biz schema via Supabase Management API
const PAT         = process.env.SUPABASE_PAT || process.env.PAT;
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_KEY;
const { createClient } = require('@supabase/supabase-js');

if (!PROJECT_REF || (!SERVICE_KEY && !PAT)) {
  console.error('❌ Missing SUPABASE_PROJECT_REF and SUPABASE_SERVICE_ROLE_KEY / SUPABASE_PAT environment variables.');
  process.exit(1);
}

const supabase = createClient(
  `https://${PROJECT_REF}.supabase.co`,
  SERVICE_KEY || '',
  { auth: { persistSession: false } }
);


async function sql(query, label) {
  const r = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PAT}`,
      },
      body: JSON.stringify({ query }),
    }
  );
  const body = await r.text();
  if (r.ok) {
    console.log(`  ✅ ${label}`);
  } else {
    console.log(`  ❌ ${label}: ${body.slice(0, 200)}`);
  }
  return r.ok;
}

const STEPS = [
  {
    label: 'Enable uuid-ossp extension',
    query: `create extension if not exists "uuid-ossp";`
  },
  {
    label: 'Create profiles table',
    query: `
      create table if not exists public.profiles (
        id           uuid primary key references auth.users(id) on delete cascade,
        full_name    text not null,
        role         text not null check (role in ('owner','salon_employee')),
        employee_id  uuid,
        created_at   timestamptz default now()
      );`
  },
  {
    label: 'Create students table',
    query: `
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
      );`
  },
  {
    label: 'Create payments table',
    query: `
      create table if not exists public.payments (
        id              uuid primary key default uuid_generate_v4(),
        student_id      uuid not null references public.students(id) on delete cascade,
        amount          numeric(10,2) not null,
        payment_date    date not null default current_date,
        month_paid_for  text not null,
        notes           text,
        created_at      timestamptz default now()
      );`
  },
  {
    label: 'Create employees table',
    query: `
      create table if not exists public.employees (
        id          uuid primary key default uuid_generate_v4(),
        full_name   text not null,
        phone       text,
        hire_date   date not null default current_date,
        is_active   boolean not null default true,
        created_at  timestamptz default now()
      );`
  },
  {
    label: 'Add employee_id FK to profiles',
    query: `
      do $$ begin
        alter table public.profiles
          add constraint fk_profiles_employee
          foreign key (employee_id) references public.employees(id)
          on delete set null deferrable initially deferred;
      exception when duplicate_object then null;
      end $$;`
  },
  {
    label: 'Create daily_income table',
    query: `
      create table if not exists public.daily_income (
        id           uuid primary key default uuid_generate_v4(),
        employee_id  uuid not null references public.employees(id) on delete cascade,
        date         date not null default current_date,
        amount       numeric(10,2) not null,
        notes        text,
        created_at   timestamptz default now()
      );`
  },
  {
    label: 'Create stock_items table',
    query: `
      create table if not exists public.stock_items (
        id                   uuid primary key default uuid_generate_v4(),
        name                 text not null,
        quantity             numeric(10,2) not null default 0,
        unit                 text not null default 'pcs',
        low_stock_threshold  numeric(10,2) not null default 5,
        updated_at           timestamptz default now(),
        created_at           timestamptz default now()
      );`
  },
  {
    label: 'Create indexes',
    query: `
      create index if not exists idx_students_course    on public.students(course);
      create index if not exists idx_students_active    on public.students(is_active);
      create index if not exists idx_payments_student   on public.payments(student_id);
      create index if not exists idx_payments_date      on public.payments(payment_date desc);
      create index if not exists idx_income_employee    on public.daily_income(employee_id);
      create index if not exists idx_income_date        on public.daily_income(date desc);
      create index if not exists idx_stock_name         on public.stock_items(name);`
  },
  {
    label: 'Enable RLS on all tables',
    query: `
      alter table public.profiles     enable row level security;
      alter table public.students     enable row level security;
      alter table public.payments     enable row level security;
      alter table public.employees    enable row level security;
      alter table public.daily_income enable row level security;
      alter table public.stock_items  enable row level security;`
  },
  {
    label: 'Create helper functions (is_owner, my_employee_id)',
    query: `
      create or replace function public.is_owner()
      returns boolean language sql security definer as $$
        select exists (
          select 1 from public.profiles where id = auth.uid() and role = 'owner'
        );
      $$;

      create or replace function public.my_employee_id()
      returns uuid language sql security definer as $$
        select employee_id from public.profiles where id = auth.uid();
      $$;`
  },
  {
    label: 'Create auto-profile trigger on signup',
    query: `
      create or replace function public.handle_new_user()
      returns trigger language plpgsql security definer set search_path = public as $$
      begin
        insert into public.profiles (id, full_name, role)
        values (
          new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.email),
          coalesce(new.raw_user_meta_data->>'role', 'salon_employee')
        )
        on conflict (id) do nothing;
        return new;
      end;
      $$;

      drop trigger if exists on_auth_user_created on auth.users;
      create trigger on_auth_user_created
        after insert on auth.users
        for each row execute function public.handle_new_user();`
  },
  {
    label: 'RLS policies — profiles',
    query: `
      drop policy if exists "profiles_read"   on public.profiles;
      drop policy if exists "profiles_insert" on public.profiles;
      drop policy if exists "profiles_update" on public.profiles;
      create policy "profiles_read"   on public.profiles for select using (id = auth.uid() or public.is_owner());
      create policy "profiles_insert" on public.profiles for insert with check (public.is_owner() or id = auth.uid());
      create policy "profiles_update" on public.profiles for update using (public.is_owner() or id = auth.uid());`
  },
  {
    label: 'RLS policies — students & payments',
    query: `
      drop policy if exists "students_owner"  on public.students;
      drop policy if exists "payments_owner"  on public.payments;
      create policy "students_owner" on public.students for all using (public.is_owner()) with check (public.is_owner());
      create policy "payments_owner" on public.payments for all using (public.is_owner()) with check (public.is_owner());`
  },
  {
    label: 'RLS policies — employees',
    query: `
      drop policy if exists "employees_owner"    on public.employees;
      drop policy if exists "employees_self"     on public.employees;
      create policy "employees_owner" on public.employees for all using (public.is_owner()) with check (public.is_owner());
      create policy "employees_self"  on public.employees for select using (id = public.my_employee_id());`
  },
  {
    label: 'RLS policies — daily_income',
    query: `
      drop policy if exists "income_owner"    on public.daily_income;
      drop policy if exists "income_self_r"   on public.daily_income;
      drop policy if exists "income_self_w"   on public.daily_income;
      create policy "income_owner"  on public.daily_income for all using (public.is_owner()) with check (public.is_owner());
      create policy "income_self_r" on public.daily_income for select using (employee_id = public.my_employee_id());
      create policy "income_self_w" on public.daily_income for insert with check (employee_id = public.my_employee_id());`
  },
  {
    label: 'RLS policies — stock_items',
    query: `
      drop policy if exists "stock_owner" on public.stock_items;
      drop policy if exists "stock_read"  on public.stock_items;
      create policy "stock_owner" on public.stock_items for all using (public.is_owner()) with check (public.is_owner());
      create policy "stock_read"  on public.stock_items for select using (auth.uid() is not null);`
  },
  {
    label: 'Create overdue_students view',
    query: `
      create or replace view public.overdue_students as
      select s.*, max(p.payment_date) as last_payment_date,
             current_date - max(p.payment_date) as days_overdue
      from public.students s
      left join public.payments p on p.student_id = s.id
      where s.is_active = true
      group by s.id
      having max(p.payment_date) < current_date - interval '30 days'
          or max(p.payment_date) is null;`
  },
  {
    label: 'Insert sample stock items',
    query: `
      insert into public.stock_items (name, quantity, unit, low_stock_threshold) values
        ('Hair Dye - Black',   15, 'bottle', 5),
        ('Hair Dye - Brown',    8, 'bottle', 5),
        ('Shampoo',            20, 'bottle', 5),
        ('Conditioner',        12, 'bottle', 4),
        ('Scissors',            5, 'pcs',    2),
        ('Hair Clips (pack)',  30, 'pcs',    10)
      on conflict do nothing;`
  },
];

async function verifyTables() {
  const tables = ['profiles','students','payments','employees','daily_income','stock_items'];
  console.log('\n📋 Verifying tables...');
  let allOk = true;
  for (const t of tables) {
    const { error } = await supabase.from(t).select('id').limit(1);
    const ok = !error;
    if (!ok) allOk = false;
    console.log(`  ${ok ? '✅' : '❌'} ${t}${error ? ' — ' + error.message : ''}`);
  }
  return allOk;
}

async function main() {
  console.log('🚀 T-Biz Schema Migration\n');
  let ok = 0, fail = 0;
  for (const step of STEPS) {
    const success = await sql(step.query, step.label);
    if (success) ok++; else fail++;
  }
  console.log(`\n📊 ${ok} succeeded, ${fail} failed`);
  const allOk = await verifyTables();
  console.log(allOk
    ? '\n🎉 All tables created successfully! App is ready.'
    : '\n⚠️  Some tables missing. Check errors above.'
  );
}

main().catch(console.error);
