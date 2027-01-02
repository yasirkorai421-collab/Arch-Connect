import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

const isMissing = (value) =>
  !value ||
  value.startsWith('your_supabase') ||
  value.includes('_here');

if (isMissing(supabaseUrl) || isMissing(supabaseAnonKey)) {
  console.error('❌ SUPABASE_URL / SUPABASE_ANON_KEY missing in .env');
  process.exit(1);
}

if (isMissing(supabaseServiceKey)) {
  console.error('❌ SUPABASE_SERVICE_KEY still a placeholder. Add the secret key (sb_secret_...) to .env and restart.');
  process.exit(1);
}

// Client for password sign-in (public operations)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client for server-side operations (bypasses RLS — keep secret)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

console.log('✅ Supabase clients initialized');
