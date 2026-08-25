-- ============================================================
--  T-Biz Complete Database Schema
--  Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── 1. ENABLE EXTENSIONS ──────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── 2. PROFILES ──────────────────────────────────────────
-- Extends Supabase auth.users. One row per user.
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text not null,
  role         text not null check (role in ('owner', 'salon_employee')),
  employee_id  uuid,                -- FK to employees (set after employee is created)
  created_at   timestamptz default now()
);

-- Auto-create a profile row when a new auth user signs up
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
  for each row execute function public.handle_new_user();

-- ── 3. STUDENTS ───────────────────────────────────────────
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

create index if not exists idx_students_course     on public.students(course);
create index if not exists idx_students_is_active  on public.students(is_active);

-- ── 4. PAYMENTS ──────────────────────────────────────────
create table if not exists public.payments (
  id              uuid primary key default uuid_generate_v4(),
  student_id      uuid not null references public.students(id) on delete cascade,
  amount          numeric(10,2) not null,
  payment_date    date not null default current_date,
  month_paid_for  text not null,   -- format: 'YYYY-MM'
  notes           text,
  created_at      timestamptz default now()
);

create index if not exists idx_payments_student_id    on public.payments(student_id);
create index if not exists idx_payments_payment_date  on public.payments(payment_date desc);

-- ── 5. EMPLOYEES ─────────────────────────────────────────
create table if not exists public.employees (
  id          uuid primary key default uuid_generate_v4(),
  full_name   text not null,
  phone       text,
  hire_date   date not null default current_date,
  is_active   boolean not null default true,
  created_at  timestamptz default now()
);

-- Add FK from profiles to employees (deferred so both can exist)
alter table public.profiles
  add constraint fk_profiles_employee
  foreign key (employee_id) references public.employees(id)
  on delete set null
  deferrable initially deferred;

-- ── 6. DAILY INCOME ──────────────────────────────────────
create table if not exists public.daily_income (
  id           uuid primary key default uuid_generate_v4(),
  employee_id  uuid not null references public.employees(id) on delete cascade,
  date         date not null default current_date,
  amount       numeric(10,2) not null,
  notes        text,
  created_at   timestamptz default now()
);

create index if not exists idx_daily_income_employee_id  on public.daily_income(employee_id);
create index if not exists idx_daily_income_date         on public.daily_income(date desc);

-- ── 7. STOCK ITEMS ───────────────────────────────────────
create table if not exists public.stock_items (
  id                   uuid primary key default uuid_generate_v4(),
  name                 text not null,
  quantity             numeric(10,2) not null default 0,
  unit                 text not null default 'pcs',
  low_stock_threshold  numeric(10,2) not null default 5,
  updated_at           timestamptz default now(),
  created_at           timestamptz default now()
);

create index if not exists idx_stock_items_name on public.stock_items(name);

-- ── 8. ROW LEVEL SECURITY (RLS) ──────────────────────────
-- Enable RLS on all tables
alter table public.profiles     enable row level security;
alter table public.students     enable row level security;
alter table public.payments     enable row level security;
alter table public.employees    enable row level security;
alter table public.daily_income enable row level security;
alter table public.stock_items  enable row level security;

-- Helper: check if current user is owner
create or replace function public.is_owner()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

-- Helper: get current user's employee_id
create or replace function public.my_employee_id()
returns uuid language sql security definer as $$
  select employee_id from public.profiles where id = auth.uid();
$$;

-- ── PROFILES policies ─────────────────────────────────────
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
  on public.profiles for select
  using (id = auth.uid() or public.is_owner());

drop policy if exists "profiles: owner insert" on public.profiles;
create policy "profiles: owner insert"
  on public.profiles for insert
  with check (public.is_owner() or id = auth.uid());

drop policy if exists "profiles: owner update" on public.profiles;
create policy "profiles: owner update"
  on public.profiles for update
  using (public.is_owner() or id = auth.uid());

-- ── STUDENTS policies ─────────────────────────────────────
drop policy if exists "students: owner all" on public.students;
create policy "students: owner all"
  on public.students for all
  using (public.is_owner())
  with check (public.is_owner());

-- ── PAYMENTS policies ─────────────────────────────────────
drop policy if exists "payments: owner all" on public.payments;
create policy "payments: owner all"
  on public.payments for all
  using (public.is_owner())
  with check (public.is_owner());

-- ── EMPLOYEES policies ────────────────────────────────────
drop policy if exists "employees: owner all" on public.employees;
create policy "employees: owner all"
  on public.employees for all
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "employees: employee read own" on public.employees;
create policy "employees: employee read own"
  on public.employees for select
  using (id = public.my_employee_id());

-- ── DAILY INCOME policies ─────────────────────────────────
drop policy if exists "daily_income: owner all" on public.daily_income;
create policy "daily_income: owner all"
  on public.daily_income for all
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "daily_income: employee own" on public.daily_income;
create policy "daily_income: employee own"
  on public.daily_income for select
  using (employee_id = public.my_employee_id());

drop policy if exists "daily_income: employee insert" on public.daily_income;
create policy "daily_income: employee insert"
  on public.daily_income for insert
  with check (employee_id = public.my_employee_id());

-- ── STOCK ITEMS policies ──────────────────────────────────
drop policy if exists "stock: owner all" on public.stock_items;
create policy "stock: owner all"
  on public.stock_items for all
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "stock: employee read" on public.stock_items;
create policy "stock: employee read"
  on public.stock_items for select
  using (auth.uid() is not null);   -- any logged-in user can view stock

-- ── 9. USEFUL VIEWS ──────────────────────────────────────
-- View: overdue students (no payment in last 30 days)
create or replace view public.overdue_students as
select
  s.*,
  max(p.payment_date) as last_payment_date,
  current_date - max(p.payment_date) as days_overdue
from public.students s
left join public.payments p on p.student_id = s.id
where s.is_active = true
group by s.id
having
  max(p.payment_date) < current_date - interval '30 days'
  or max(p.payment_date) is null;

-- View: monthly income summary per employee
create or replace view public.monthly_income_summary as
select
  e.id as employee_id,
  e.full_name,
  to_char(di.date, 'YYYY-MM') as month,
  sum(di.amount) as total_amount,
  count(*) as entry_count
from public.employees e
join public.daily_income di on di.employee_id = e.id
group by e.id, e.full_name, to_char(di.date, 'YYYY-MM')
order by month desc, e.full_name;

-- ── 10. SAMPLE DATA (optional, comment out if not needed) ─
-- Insert a sample stock item so the list isn't empty:
insert into public.stock_items (name, quantity, unit, low_stock_threshold) values
  ('Hair Dye - Black',    15, 'bottle', 5),
  ('Hair Dye - Brown',    8,  'bottle', 5),
  ('Shampoo',             20, 'bottle', 5),
  ('Conditioner',         12, 'bottle', 4),
  ('Scissors',            5,  'pcs',    2),
  ('Hair Clips (pack)',   30, 'pcs',    10)
on conflict do nothing;

-- ── DONE ─────────────────────────────────────────────────
select 'T-Biz schema created successfully! ✅' as status;
