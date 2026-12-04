// update_roles.cjs — Adds school_employee role + updates RLS for full role separation
const { createClient } = require('@supabase/supabase-js');

const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_KEY;
const PAT         = process.env.SUPABASE_PAT || process.env.PAT;
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF;

if (!PROJECT_REF || (!SERVICE_KEY && !PAT)) {
  console.error('❌ Missing SUPABASE_PROJECT_REF and SUPABASE_SERVICE_ROLE_KEY / SUPABASE_PAT environment variables.');
  process.exit(1);
}

const supabase = createClient(`https://${PROJECT_REF}.supabase.co`, SERVICE_KEY || '', { auth: { persistSession: false } });


async function sql(query, label) {
  const r = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${PAT}` },
      body: JSON.stringify({ query }),
    }
  );
  const body = await r.text();
  console.log(`${r.ok ? '✅' : '❌'} ${label}${r.ok ? '' : ': ' + body.slice(0, 300)}`);
  return r.ok;
}

async function main() {
  console.log('🔐 Updating roles & RLS for full role separation...\n');

  // 1. Alter profiles constraint to allow school_employee role
  await sql(`
    alter table public.profiles
      drop constraint if exists profiles_role_check;
    alter table public.profiles
      add constraint profiles_role_check
      check (role in ('owner', 'salon_employee', 'school_employee'));
  `, 'Add school_employee to allowed roles');

  // 2. Change Aman's role from owner → school_employee
  await sql(`
    update public.profiles
    set role = 'school_employee'
    where full_name = 'Aman';
  `, "Update Aman's role to school_employee");

  // 3. Helper: is_school_employee()
  await sql(`
    create or replace function public.is_school_employee()
    returns boolean language sql security definer as $$
      select exists (
        select 1 from public.profiles where id = auth.uid() and role = 'school_employee'
      );
    $$;
    create or replace function public.is_salon_employee()
    returns boolean language sql security definer as $$
      select exists (
        select 1 from public.profiles where id = auth.uid() and role = 'salon_employee'
      );
    $$;
  `, 'Create role helper functions');

  // 4. STUDENTS — owner + school_employee only
  await sql(`
    drop policy if exists "students_owner"         on public.students;
    drop policy if exists "students_school_read"   on public.students;
    drop policy if exists "students_school_write"  on public.students;
    create policy "students_school_all"
      on public.students for all
      using (public.is_owner() or public.is_school_employee())
      with check (public.is_owner() or public.is_school_employee());
  `, 'Students RLS: owner + school_employee only');

  // 5. PAYMENTS — owner + school_employee only
  await sql(`
    drop policy if exists "payments_owner"        on public.payments;
    drop policy if exists "payments_school_read"  on public.payments;
    create policy "payments_school_all"
      on public.payments for all
      using (public.is_owner() or public.is_school_employee())
      with check (public.is_owner() or public.is_school_employee());
  `, 'Payments RLS: owner + school_employee only');

  // 6. EMPLOYEES — owner only (salon_employee can read their own row only)
  await sql(`
    drop policy if exists "employees_owner"   on public.employees;
    drop policy if exists "employees_self"    on public.employees;
    create policy "employees_owner"
      on public.employees for all
      using (public.is_owner()) with check (public.is_owner());
    create policy "employees_self_read"
      on public.employees for select
      using (id = public.my_employee_id() and public.is_salon_employee());
  `, 'Employees RLS: owner all, salon_employee own row only');

  // 7. DAILY INCOME — owner full, salon_employee own rows only
  await sql(`
    drop policy if exists "income_owner"   on public.daily_income;
    drop policy if exists "income_self_r"  on public.daily_income;
    drop policy if exists "income_self_w"  on public.daily_income;
    create policy "income_owner"
      on public.daily_income for all
      using (public.is_owner()) with check (public.is_owner());
    create policy "income_self_read"
      on public.daily_income for select
      using (employee_id = public.my_employee_id() and public.is_salon_employee());
    create policy "income_self_insert"
      on public.daily_income for insert
      with check (employee_id = public.my_employee_id() and public.is_salon_employee());
  `, 'Daily income RLS: owner all, salon_employee own only (hidden from school & others)');

  // 8. STOCK ITEMS — owner all, salon_employee read, school_employee NO ACCESS
  await sql(`
    drop policy if exists "stock_owner"  on public.stock_items;
    drop policy if exists "stock_read"   on public.stock_items;
    create policy "stock_owner"
      on public.stock_items for all
      using (public.is_owner()) with check (public.is_owner());
    create policy "stock_salon_read"
      on public.stock_items for select
      using (public.is_salon_employee());
  `, 'Stock RLS: owner all, salon_employee read only, school_employee NO access');

  // 9. STOCK USAGE — owner all, salon_employee own only
  await sql(`
    drop policy if exists "stock_usage_owner"   on public.stock_usage;
    drop policy if exists "stock_usage_self_r"  on public.stock_usage;
    drop policy if exists "stock_usage_self_w"  on public.stock_usage;
    create policy "stock_usage_owner"
      on public.stock_usage for all
      using (public.is_owner()) with check (public.is_owner());
    create policy "stock_usage_self_read"
      on public.stock_usage for select
      using (
        public.is_salon_employee() and
        daily_income_id in (select id from public.daily_income where employee_id = public.my_employee_id())
      );
    create policy "stock_usage_self_insert"
      on public.stock_usage for insert
      with check (
        public.is_salon_employee() and
        daily_income_id in (select id from public.daily_income where employee_id = public.my_employee_id())
      );
  `, 'Stock usage RLS: owner all, salon_employee own only');

  // 10. PROFILES — all roles read their own; only owners can insert/update roles
  await sql(`
    drop policy if exists "profiles_read"   on public.profiles;
    drop policy if exists "profiles_insert" on public.profiles;
    drop policy if exists "profiles_update" on public.profiles;
    create policy "profiles_read"
      on public.profiles for select
      using (id = auth.uid() or public.is_owner());
    create policy "profiles_insert"
      on public.profiles for insert
      with check (public.is_owner());
    create policy "profiles_update"
      on public.profiles for update
      using (public.is_owner())
      with check (public.is_owner());
  `, 'Profiles RLS: each user reads own, owner reads/writes all');

  console.log('\n📋 Verifying Aman role update...');
  const { data, error } = await supabase.from('profiles').select('full_name, role');
  if (error) console.log('Error:', error.message);
  else data.forEach(p => console.log(`  ${p.full_name}: ${p.role}`));

  console.log('\n✅ Role separation complete!');
}

main().catch(console.error);
