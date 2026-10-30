// create_users.cjs — Creates T-Biz app users via Supabase Admin API
const { createClient } = require('@supabase/supabase-js');

const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_KEY;
const _PAT        = process.env.SUPABASE_PAT || process.env.PAT;

const PROJECT_REF = process.env.SUPABASE_PROJECT_REF || 'jkjpsxldcwftssydfkra';

if (!SERVICE_KEY) {
  console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY environment variable. Run with:');
  console.error('   SUPABASE_SERVICE_ROLE_KEY="your-key" node scripts/create_users.cjs');
  process.exit(1);
}

const supabase = createClient(
  `https://${PROJECT_REF}.supabase.co`,
  SERVICE_KEY,
  { auth: { persistSession: false } }
);


const DOMAIN = 'tbiz.app'; // internal email domain


const USERS = [
  {
    username:  'teme123',
    password:  'teme123',
    full_name: 'Temesgen',
    role:      'owner',
    is_salon_employee: false,
  },
  {
    username:  'aman123',
    password:  'aman123',
    full_name: 'Aman',
    role:      'owner',   // school staff needs owner access
    is_salon_employee: false,
  },
  {
    username:  'beti123',
    password:  'beti123',
    full_name: 'Beti',
    role:      'salon_employee',
    is_salon_employee: true,
  },
];

async function main() {
  console.log('👤 Creating T-Biz users...\n');

  for (const u of USERS) {
    const email = `${u.username}@${DOMAIN}`;
    console.log(`Creating ${u.full_name} (${u.username})...`);

    // 1. Create auth user
    const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
      email,
      password: u.password,
      email_confirm: true,   // auto-confirm, no email needed
      user_metadata: { full_name: u.full_name, role: u.role },
    });

    if (authErr) {
      console.log(`  ❌ Auth error: ${authErr.message}`);
      continue;
    }
    const userId = authData.user.id;
    console.log(`  ✅ Auth user created: ${userId}`);

    // 2. Upsert profile with correct role
    const { error: profErr } = await supabase
      .from('profiles')
      .upsert({ id: userId, full_name: u.full_name, role: u.role }, { onConflict: 'id' });

    if (profErr) {
      console.log(`  ❌ Profile error: ${profErr.message}`);
    } else {
      console.log(`  ✅ Profile set — role: ${u.role}`);
    }

    // 3. If salon employee → create employee record & link
    if (u.is_salon_employee) {
      const { data: empData, error: empErr } = await supabase
        .from('employees')
        .insert({ full_name: u.full_name, hire_date: new Date().toISOString().split('T')[0], is_active: true })
        .select()
        .single();

      if (empErr) {
        console.log(`  ❌ Employee record error: ${empErr.message}`);
      } else {
        // Link employee_id in profile
        const { error: linkErr } = await supabase
          .from('profiles')
          .update({ employee_id: empData.id })
          .eq('id', userId);

        if (linkErr) {
          console.log(`  ❌ Link error: ${linkErr.message}`);
        } else {
          console.log(`  ✅ Employee record created & linked (${empData.id})`);
        }
      }
    }

    console.log(`  📧 Login: ${u.username}  🔑 Password: ${u.password}\n`);
  }

  console.log('--- Summary ---');
  console.log('Username    Password   Role');
  console.log('teme123     teme123    owner (full access)');
  console.log('aman123     aman123    owner (school access)');
  console.log('beti123     beti123    salon_employee');
  console.log('\nAll users can log in at http://localhost:5173');
}

main().catch(console.error);
