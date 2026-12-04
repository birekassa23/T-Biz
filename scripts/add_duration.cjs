// add_duration.cjs — Adds duration_months to students table
const PAT         = process.env.SUPABASE_PAT || process.env.PAT;
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF;

if (!PAT || !PROJECT_REF) {
  console.error('❌ Missing SUPABASE_PAT or SUPABASE_PROJECT_REF environment variable.');
  process.exit(1);
}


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
}

async function main() {
  await sql(
    `alter table public.students add column if not exists duration_months integer not null default 1;`,
    'Add duration_months column to students'
  );
}
main().catch(console.error);
