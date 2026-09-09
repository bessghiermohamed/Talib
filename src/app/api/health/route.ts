import { hasServiceRoleKey } from '@/lib/supabase-admin'
import { NextResponse } from 'next/server'

/**
 * GET /api/health
 *
 * Lightweight operational check — reports whether the app is running and
 * which Supabase mode it is in (service-role vs anon fallback). This makes
 * deployment problems (e.g. a paused Supabase project or a missing
 * SUPABASE_SERVICE_ROLE_KEY) immediately visible instead of showing
 * infinite loading skeletons.
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    app: 'طالب | Talib',
    time: new Date().toISOString(),
    supabase: {
      serviceRoleConfigured: hasServiceRoleKey(),
      urlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      note: hasServiceRoleKey()
        ? 'Privileged operations use the service-role key.'
        : 'SUPABASE_SERVICE_ROLE_KEY is not set — privileged operations fall back to the anon key and will fail against the hardened schema-v3 policies.',
    },
  })
}
