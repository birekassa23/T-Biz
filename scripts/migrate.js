// migrate.js — runs the full T-Biz SQL schema against Supabase
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpranBzeGxkY3dmdHNzeWRma3JhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzY0OTE2MSwiZXhwIjoyMTAzMjI1MTYxfQ.YxVmzaC-nH5xW5sqkBUA5neGDUfRJHhYgCvUDnK8774';
const PROJECT_REF = 'jkjpsxldcwftssydfkra';
const BASE_URL    = `https://${PROJECT_REF}.supabase.co`;

async function sql(query) {
  // Try Supabase internal pg endpoint
  const r = await fetch(`${BASE_URL}/pg/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'apikey': SERVICE_KEY,
    },
    body: JSON.stringify({ query }),
  });
  return { status: r.status, body: await r.text() };
}

async function sqlViaRpc(query) {
  // Try via PostgREST rpc
  const r = await fetch(`${BASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'apikey': SERVICE_KEY,
    },
    body: JSON.stringify({ sql_query: query }),
  });
  return { status: r.status, body: await r.text() };
}

async function main() {
  console.log('Testing endpoints...');

  // 1. Try pg endpoint
  let r = await sql('SELECT current_database()');
  console.log('PG endpoint:', r.status, r.body.slice(0, 200));

  // 2. Try rpc endpoint
  r = await sqlViaRpc('SELECT 1');
  console.log('RPC endpoint:', r.status, r.body.slice(0, 200));

  // 3. Try Supabase management API
  const mgmtR = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ query: 'SELECT current_database()' }),
    }
  );
  console.log('Mgmt API:', mgmtR.status, (await mgmtR.text()).slice(0, 200));
}

main().catch(console.error);
