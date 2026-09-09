/**
 * Small helpers shared by the API routes.
 */

/** Detects Supabase/network-level failures (DNS, paused project, timeouts)
 * so routes can answer with a 503 + a clear Arabic message instead of a
 * misleading "wrong credentials" 401. */
export function isNetworkError(error: unknown): boolean {
  if (!error) return false
  const message = typeof error === 'string' ? error : String((error as { message?: string })?.message ?? error)
  return /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network|Failed to fetch|getaddrinfo/i.test(message)
}

export const DB_UNREACHABLE_MESSAGE =
  'تعذر الاتصال بقاعدة البيانات (Supabase). تحقق من أن المشروع يعمل وغير موقوف، ثم أعد المحاولة.'
