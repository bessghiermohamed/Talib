import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/auth/me?email=...
 *
 * Previously this was a stub that returned a placeholder message. It now
 * returns the PUBLIC profile of a user (never password fields) plus their
 * supervision scopes, so the client can re-validate a persisted session
 * after a page refresh. Requires an explicit email — it never lists users.
 */
function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (ch) => '\\' + ch)
}

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get('email')
  if (!email) {
    return NextResponse.json({ error: 'email query parameter is required' }, { status: 400 })
  }

  try {
    const normalizedEmail = email.trim().toLowerCase()

    const { data, error } = await supabase
      .from('UserProfile')
      .select('id, email, username, serialNumber, role, isOwner, avatarUrl, name, department, year, groupId, createdAt, updatedAt')
      .ilike('email', escapeLike(normalizedEmail))
      .limit(1)

    if (error) {
      console.error('me error:', error)
      return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
    }
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const user = data[0]

    const { data: scopes } = await supabase
      .from('SupervisionScope')
      .select('*, group:Group(id, name), subject:Subject(id, name)')
      .eq('supervisorId', user.id)

    const enrichedScopes = (scopes || []).map((scope: Record<string, unknown>) => {
      const group = scope.group as { name?: string } | null
      const subject = scope.subject as { name?: string } | null
      return {
        ...scope,
        subjectName: subject?.name,
        groupName: group?.name,
      }
    })

    return NextResponse.json({ user, scopes: enrichedScopes })
  } catch (error) {
    console.error('me error:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}
