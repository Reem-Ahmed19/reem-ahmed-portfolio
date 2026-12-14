import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** null when the .env keys are missing → the site uses src/data/seed.js instead */
export const supabase = url && key ? createClient(url, key) : null

if (!supabase && import.meta.env.DEV) {
  console.info('[supabase] No keys in .env, using local data from src/data/seed.js')
}
