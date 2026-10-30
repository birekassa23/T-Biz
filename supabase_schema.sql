-- ============================================================
--  T-Biz Complete Database Schema  (v2.2)
--  Changes:
--    - profiles.role includes 'school_employee'
--    - profiles.can_manage_stock allows owner to grant stock management to salon employees
--    - students: duration_months, updated_at, updated_by
--    - RLS: school_employee can CRUD students + read/insert payments
--    - RLS: stock management (add/edit/delete/restock) for owner and permitted salon employees
--  Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── 1. ENABLE EXTENSIONS ──────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── 2. PROFILES ──────────────────────────────────────────
-- Extends Supabase auth.users. One row per user.
create table if not exists public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  full_name         text not null,
  role              text not null check (role in ('owner', 'salon_employee', 'school_employee')),
  employee_id       uuid,                -- FK to employees (salon)
  school_employee_id uuid,               -- FK to school_employees (school)
  can_manage_stock  boolean not null default false,
  can_manage_school boolean not null default false,
  created_at        timestamptz default now()
);

-- Upgrade columns for existing databases
alter table public.profiles
  add column if not exists can_manage_stock boolean not null default false;
alter table public.profiles
  add column if not exists can_manage_school boolean not null default false;
alter table public.profiles
  add column if not exists school_employee_id uuid;


-- Fix role constraint for existing databases (upgrading from v1)
alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('owner', 'salon_employee', 'school_employee'));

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
  id              uuid primary key default uuid_generate_v4(),
  full_name       text not null,
  phone           text,
  course          text not null check (course in ('computer','keyboard','guitar','kirar')),
  duration_months integer not null default 1,
  monthly_fee     numeric(10,2) not null default 0,
  enrolled_date   date not null default current_date,
  is_active       boolean not null default true,
  notes           text,
  updated_at      timestamptz,
  updated_by      uuid references auth.users(id) on delete set null,
  created_by      uuid references auth.users(id) on delete set null,
  created_at      timestamptz default now()
);

-- Add missing columns when upgrading from v1
alter table public.students add column if not exists duration_months integer not null default 1;
alter table public.students add column if not exists updated_at      timestamptz;
alter table public.students add column if not exists updated_by      uuid references auth.users(id) on delete set null;
alter table public.students add column if not exists created_by      uuid references auth.users(id) on delete set null;

-- Auto-set updated_at on every row update (DB handles it — no client code needed)
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

create index if not exists idx_students_course    on public.students(course);
create index if not exists idx_students_is_active on public.students(is_active);

-- ── 4. PAYMENTS ──────────────────────────────────────────
create table if not exists public.payments (
  id              uuid primary key default uuid_generate_v4(),
  student_id      uuid not null references public.students(id) on delete cascade,
  amount          numeric(10,2) not null,
  payment_date    date not null default current_date,
  month_paid_for  text not null,   -- format: 'YYYY-MM'
  notes           text,
  created_by      uuid references auth.users(id) on delete set null,
  created_at      timestamptz default now()
);

alter table public.payments add column if not exists created_by uuid references auth.users(id) on delete set null;

create index if not exists idx_payments_student_id   on public.payments(student_id);
create index if not exists idx_payments_payment_date on public.payments(payment_date desc);

-- ── 5. EMPLOYEES ─────────────────────────────────────────
create table if not exists public.employees (
  id          uuid primary key default uuid_generate_v4(),
  full_name   text not null,
  phone       text,
  hire_date   date not null default current_date,
  is_active   boolean not null default true,
  created_at  timestamptz default now()
);

-- FK from profiles to employees (deferred so both can exist)
alter table public.profiles
  drop constraint if exists fk_profiles_employee;
alter table public.profiles
  add constraint fk_profiles_employee
  foreign key (employee_id) references public.employees(id)
  on delete set null
  deferrable initially deferred;

alter table public.profiles
  drop constraint if exists fk_profiles_school_employee;
alter table public.profiles
  add constraint fk_profiles_school_employee
  foreign key (school_employee_id) references public.school_employees(id)
  on delete set null
  deferrable initially deferred;


-- ── 5b. SCHOOL EMPLOYEES ─────────────────────────────────
create table if not exists public.school_employees (
  id          uuid primary key default uuid_generate_v4(),
  full_name   text not null,
  phone       text,
  subject     text,              -- Computer | Keyboard | Guitar | Kirar | All Subjects
  hire_date   date not null default current_date,
  is_active   boolean not null default true,
  notes       text,
  created_at  timestamptz default now()
);

alter table public.school_employees enable row level security;

create policy "owner_all_school_employees" on public.school_employees
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'owner')
  );

create policy "school_employee_read_school_employees" on public.school_employees
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('owner','school_employee'))
  );


create table if not exists public.daily_income (
  id           uuid primary key default uuid_generate_v4(),
  employee_id  uuid not null references public.employees(id) on delete cascade,
  date         date not null default current_date,
  amount       numeric(10,2) not null,
  notes        text,
  created_at   timestamptz default now()
);

create index if not exists idx_daily_income_employee_id on public.daily_income(employee_id);
create index if not exists idx_daily_income_date        on public.daily_income(date desc);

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

-- ── 8. STOCK USAGE ───────────────────────────────────────
create table if not exists public.stock_usage (
  id               uuid primary key default uuid_generate_v4(),
  daily_income_id  uuid references public.daily_income(id) on delete set null,
  stock_item_id    uuid not null references public.stock_items(id) on delete cascade,
  quantity_used    numeric(10,2) not null,
  created_at       timestamptz default now()
);

-- ── 9. ROW LEVEL SECURITY (RLS) ──────────────────────────
alter table public.profiles     enable row level security;
alter table public.students     enable row level security;
alter table public.payments     enable row level security;
alter table public.employees    enable row level security;
alter table public.daily_income enable row level security;
alter table public.stock_items  enable row level security;
alter table public.stock_usage  enable row level security;

-- Helper: check if current user is owner
create or replace function public.is_owner()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

-- Helper: check if current user is a school employee or permitted salon employee
create or replace function public.is_school_employee()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (role = 'school_employee' or (role = 'salon_employee' and can_manage_school = true))
  );
$$;

-- Helper: check if current user can manage school (owner, school employee, or permitted salon employee)
create or replace function public.can_manage_school()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (role = 'owner' or role = 'school_employee' or (role = 'salon_employee' and can_manage_school = true))
  );
$$;

-- Helper: get current user's employee_id (for salon employees)
create or replace function public.my_employee_id()
returns uuid language sql security definer as $$
  select employee_id from public.profiles where id = auth.uid();
$$;

-- Helper: check if current user can manage stock (owner, school employee, or authorized salon employee)
create or replace function public.can_manage_stock()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (
        role = 'owner'
        or role = 'school_employee'
        or (role = 'salon_employee' and can_manage_stock = true)
        or (role = 'salon_employee' and can_manage_school = true)
      )
  );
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
-- Owner: full access
drop policy if exists "students: owner all" on public.students;
create policy "students: owner all"
  on public.students for all
  using (public.is_owner())
  with check (public.is_owner());

-- School employee: read list + detail
drop policy if exists "students: school_employee select" on public.students;
create policy "students: school_employee select"
  on public.students for select
  using (public.is_school_employee());

-- School employee: register new student
drop policy if exists "students: school_employee insert" on public.students;
create policy "students: school_employee insert"
  on public.students for insert
  with check (public.is_school_employee());

-- School employee: update student info
drop policy if exists "students: school_employee update" on public.students;
create policy "students: school_employee update"
  on public.students for update
  using (public.is_school_employee())
  with check (public.is_school_employee());

-- ── PAYMENTS policies ─────────────────────────────────────
-- Owner: full access
drop policy if exists "payments: owner all" on public.payments;
create policy "payments: owner all"
  on public.payments for all
  using (public.is_owner())
  with check (public.is_owner());

-- School employee: read payment history (for student detail view)
drop policy if exists "payments: school_employee select" on public.payments;
create policy "payments: school_employee select"
  on public.payments for select
  using (public.is_school_employee());

-- School employee: record a payment
drop policy if exists "payments: school_employee insert" on public.payments;
create policy "payments: school_employee insert"
  on public.payments for insert
  with check (public.is_school_employee());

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
-- Stock add/edit/delete: owner OR salon employee with can_manage_stock = true
drop policy if exists "stock: owner all" on public.stock_items;
drop policy if exists "stock: manage"    on public.stock_items;
create policy "stock: manage"
  on public.stock_items for all
  using (public.can_manage_stock())
  with check (public.can_manage_stock());

-- Stock read: any logged-in user (salon employees need it for income recording)
drop policy if exists "stock: employee read" on public.stock_items;
create policy "stock: employee read"
  on public.stock_items for select
  using (auth.uid() is not null);

-- ── STOCK USAGE policies ──────────────────────────────────
drop policy if exists "stock_usage: owner all" on public.stock_usage;
create policy "stock_usage: owner all"
  on public.stock_usage for all
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "stock_usage: employee insert" on public.stock_usage;
create policy "stock_usage: employee insert"
  on public.stock_usage for insert
  with check (auth.uid() is not null);

drop policy if exists "stock_usage: employee select" on public.stock_usage;
create policy "stock_usage: employee select"
  on public.stock_usage for select
  using (auth.uid() is not null);

-- ── 8b. STOCK TRANSACTIONS (Audit Trail for Restocks & Adjustments) ──
create table if not exists public.stock_transactions (
  id              uuid primary key default uuid_generate_v4(),
  stock_item_id   uuid not null references public.stock_items(id) on delete cascade,
  quantity_added  numeric(10,2) not null,
  notes           text,
  created_by      uuid references auth.users(id) on delete set null,
  created_at      timestamptz default now()
);

create index if not exists idx_stock_transactions_item_id on public.stock_transactions(stock_item_id);
create index if not exists idx_stock_transactions_created_at on public.stock_transactions(created_at desc);

alter table public.stock_transactions enable row level security;

drop policy if exists "stock_transactions: read auth" on public.stock_transactions;
create policy "stock_transactions: read auth"
  on public.stock_transactions for select
  using (auth.uid() is not null);

drop policy if exists "stock_transactions: insert auth" on public.stock_transactions;
create policy "stock_transactions: insert auth"
  on public.stock_transactions for insert
  with check (auth.uid() is not null);

drop policy if exists "stock_transactions: owner all" on public.stock_transactions;
create policy "stock_transactions: owner all"
  on public.stock_transactions for all
  using (public.is_owner())
  with check (public.is_owner());

-- ── 10. USEFUL VIEWS ─────────────────────────────────────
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

-- ── 11. SAMPLE DATA (optional) ───────────────────────────
-- Salon Stock Items
insert into public.stock_items (name, quantity, unit, low_stock_threshold) values
  ('Hair Dye - Black',    15, 'bottle', 5),
  ('Hair Dye - Brown',    8,  'bottle', 5),
  ('Shampoo',             20, 'bottle', 5),
  ('Conditioner',         12, 'bottle', 4),
  ('Scissors',            5,  'pcs',    2),
  ('Hair Clips (pack)',   30, 'pcs',    10)
on conflict do nothing;

-- School Stock & Supplies (Prefix: [School:<category>] <item name>)
insert into public.stock_items (name, quantity, unit, low_stock_threshold) values
  ('[School:computer] CAT6 Ethernet Cables (2m)', 35, 'pcs', 10),
  ('[School:computer] USB Optical Mouse', 18, 'pcs', 5),
  ('[School:computer] Standard USB Keyboard', 12, 'pcs', 4),
  ('[School:computer] RJ45 Connectors (Pack of 50)', 8, 'box', 3),
  ('[School:computer] USB Flash Drives 32GB', 14, 'pcs', 5),
  ('[School:music] Guitar Strings (Acoustic Set)', 15, 'set', 4),
  ('[School:music] Kirar Strings (Traditional Set)', 22, 'set', 6),
  ('[School:music] 6.35mm to 3.5mm Audio Adapters', 9, 'pcs', 3),
  ('[School:music] Guitar Picks (0.71mm pack)', 45, 'pcs', 15),
  ('[School:music] Keyboard Power Adapters 12V', 4, 'pcs', 2),
  ('[School:general] A4 Printing Paper Reams', 25, 'ream', 5),
  ('[School:general] Whiteboard Markers (Assorted)', 40, 'pcs', 10),
  ('[School:general] Student Certificate Paper Sheets', 150, 'sheet', 30)
on conflict do nothing;

-- ── DONE ─────────────────────────────────────────────────
select 'T-Biz schema v2.1 (with School Stock & Transactions) created successfully! ✅' as status;
