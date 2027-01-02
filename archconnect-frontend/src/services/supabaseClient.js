import { createClient } from '@supabase/supabase-js'

const hostedProject = new URL('https://supabase.co')
hostedProject.hostname = 'rpbxuuwckzougdgzifrd.supabase.co'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ||
  (import.meta.env.PROD ? hostedProject.origin : undefined)
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})

export default supabase
