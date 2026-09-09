import { createClient } from '@supabase/supabase-js'

// Public (anon) client — safe for read-only access to content tables.
// NOTE: the fallback URL MUST match the `ref` claim inside the anon JWT.
// Fix: previous fallback 'jphrbljtbnjtdujeznso' was a scrambled typo of the
// real project ref 'jhrbljbtbnjtdujevnso' (see the JWT payload) — it never resolved.
const DEFAULT_SUPABASE_URL = 'https://jhrbljbtbnjtdujevnso.supabase.co'
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpocmJsamJ0Ym5qdGR1amV2bnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2ODU2NzcsImV4cCI6MjEwMzI2MTY3N30.Chh4rM6vBITrv89PS_WjZX3e_o3UheQvvsiKnf630G0'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY

if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== DEFAULT_SUPABASE_URL) {
  console.warn(
    '[supabase] NEXT_PUBLIC_SUPABASE_URL override is set and differs from the URL derived from the anon key. ' +
      'Make sure it points to the same project (ref jhrbljbtbnjtdujevnso).'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
