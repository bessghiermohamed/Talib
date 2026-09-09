import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Server-side privileged Supabase client.
 *
 * Uses SUPABASE_SERVICE_ROLE_KEY when available (bypasses RLS — meant ONLY
 * for trusted server code: login, register, admin writes, seeding).
 * Falls back to the public anon client with a loud warning so the app keeps
 * working against the legacy schema, while the new hardened policies in
 * `supabase/schema-v3.sql` require the service key for writes.
 */
let cachedAdminClient: SupabaseClient | null = null
let warned = false

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jhrbljbtbnjtdujevnso.supabase.co'
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpocmJsamJ0Ym5qdGR1amV2bnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2ODU2NzcsImV4cCI6MjEwMzI2MTY3N30.Chh4rM6vBITrv89PS_WjZX3e_o3UheQvvsiKnf630G0'

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (serviceKey) {
    cachedAdminClient = createClient(SUPABASE_URL, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    return cachedAdminClient
  }

  if (!warned) {
    warned = true
    console.warn(
      '[supabase-admin] SUPABASE_SERVICE_ROLE_KEY is not set — falling back to the public anon key. ' +
        'Login, registration and admin writes will FAIL once the hardened policies in supabase/schema-v3.sql are applied. ' +
        'Set SUPABASE_SERVICE_ROLE_KEY in your environment (Vercel → Settings → Environment Variables).'
    )
  }

  cachedAdminClient = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return cachedAdminClient
}

/** True when a real service-role key is configured. */
export function hasServiceRoleKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}
