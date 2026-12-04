// grant_stock_management.cjs — Adds can_manage_stock to profiles + updates RLS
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
  console.log('🔧 Adding can_manage_stock permission...\n');

  // 1. Add can_manage_stock column to profiles
  await sql(`
    alter table public.profiles
      add column if not exists can_manage_stock boolean not null default false;
  `, 'Add can_manage_stock column to profiles');

  // 2. Helper function: can current user manage stock?
  await sql(`
    create or replace function public.can_manage_stock()
    returns boolean language sql security definer as $$
      select exists (
        select 1 from public.profiles
        where id = auth.uid()
          and (role = 'owner' or (role = 'salon_employee' and can_manage_stock = true))
      );
    $$;
  `, 'Create can_manage_stock() helper function');

  // 3. Update stock_items RLS:
  //    - Read:  salon_employee (all) + owner
  //    - Write: owner + salon_employee WITH can_manage_stock = true
  await sql(`
    drop policy if exists "stock_owner"       on public.stock_items;
    drop policy if exists "stock_salon_read"  on public.stock_items;
    drop policy if exists "stock_manage"      on public.stock_items;

    -- Owner: full control
    create policy "stock_owner"
      on public.stock_items for all
      using (public.is_owner()) with check (public.is_owner());

    -- Salon employee with permission: full control on salon items only
    create policy "stock_manage"
      on public.stock_items for all
      using (not (name ilike '[School%') and public.is_salon_employee() and public.can_manage_stock())
      with check (not (name ilike '[School%') and public.is_salon_employee() and public.can_manage_stock());

    -- All salon employees: read only (salon items only)
    create policy "stock_salon_read"
      on public.stock_items for select
      using (not (name ilike '[School%') and public.is_salon_employee());
  `, 'Stock RLS: owner full, permitted salon_employee full, others read');

  // 4. Update stock_usage RLS accordingly
  await sql(`
    drop policy if exists "stock_usage_owner"        on public.stock_usage;
    drop policy if exists "stock_usage_self_read"    on public.stock_usage;
    drop policy if exists "stock_usage_self_insert"  on public.stock_usage;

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
  `, 'Stock usage RLS updated');

  // Verify
  const { data, error } = await supabase.from('profiles').select('full_name, role, can_manage_stock');
  if (error) console.log('Error:', error.message);
  else {
    console.log('\n📋 Current profiles:');
    data.forEach(p => console.log(`  ${p.full_name}: ${p.role}, stock_manage=${p.can_manage_stock}`));
  }
  console.log('\n✅ Done! Owner can now grant stock management to salon workers.');
}

main().catch(console.error);
