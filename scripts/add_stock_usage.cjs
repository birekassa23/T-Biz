// add_stock_usage.cjs — Adds stock_usage table to T-Biz schema
const { createClient } = require('@supabase/supabase-js');

const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpranBzeGxkY3dmdHNzeWRma3JhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzY0OTE2MSwiZXhwIjoyMTAzMjI1MTYxfQ.YxVmzaC-nH5xW5sqkBUA5neGDUfRJHhYgCvUDnK8774';
const PAT         = 'sbp_5ee58d4980daf048886812d343bd97e035407add';
const PROJECT_REF = 'jkjpsxldcwftssydfkra';

const supabase = createClient(`https://${PROJECT_REF}.supabase.co`, SERVICE_KEY, { auth: { persistSession: false } });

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
  console.log(`${r.ok ? '✅' : '❌'} ${label}${r.ok ? '' : ': ' + body.slice(0, 200)}`);
  return r.ok;
}

async function main() {
  console.log('🚀 Adding stock_usage table...\n');

  await sql(`
    create table if not exists public.stock_usage (
      id              uuid primary key default uuid_generate_v4(),
      daily_income_id uuid references public.daily_income(id) on delete cascade,
      stock_item_id   uuid not null references public.stock_items(id) on delete restrict,
      quantity_used   numeric(10,2) not null,
      created_at      timestamptz default now()
    );
    create index if not exists idx_stock_usage_income on public.stock_usage(daily_income_id);
    create index if not exists idx_stock_usage_item   on public.stock_usage(stock_item_id);
  `, 'Create stock_usage table + indexes');

  await sql(`alter table public.stock_usage enable row level security;`, 'Enable RLS');

  await sql(`
    drop policy if exists "stock_usage_owner"    on public.stock_usage;
    drop policy if exists "stock_usage_self_r"   on public.stock_usage;
    drop policy if exists "stock_usage_self_w"   on public.stock_usage;
    create policy "stock_usage_owner"  on public.stock_usage for all using (public.is_owner()) with check (public.is_owner());
    create policy "stock_usage_self_r" on public.stock_usage for select using (
      daily_income_id in (select id from public.daily_income where employee_id = public.my_employee_id())
    );
    create policy "stock_usage_self_w" on public.stock_usage for insert with check (
      daily_income_id in (select id from public.daily_income where employee_id = public.my_employee_id())
    );
  `, 'RLS policies for stock_usage');

  // Verify
  const { error } = await supabase.from('stock_usage').select('id').limit(1);
  console.log(`\n${error ? '❌' : '✅'} stock_usage table: ${error ? error.message : 'Ready!'}`);
}

main().catch(console.error);
