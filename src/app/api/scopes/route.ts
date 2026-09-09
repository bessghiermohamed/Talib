import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/scopes?supervisorId=...
 *
 * Fix: this route previously returned EVERY supervision scope in the
 * database to any anonymous caller (a data-isolation leak). It now requires
 * an explicit supervisorId filter. The logged-in supervisor's scopes are
 * already delivered through the login response, so nothing in the UI relied
 * on the unfiltered listing.
 */
export async function GET(request: NextRequest) {
  try {
    const supervisorId = request.nextUrl.searchParams.get('supervisorId')
    if (!supervisorId) {
      return NextResponse.json(
        { error: 'supervisorId query parameter is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('SupervisionScope')
      .select('*, group:Group(id, name), subject:Subject(id, name)')
      .eq('supervisorId', supervisorId)
      .order('createdAt', { ascending: false })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch scopes' }, { status: 500 })
    }

    const enriched = (data || []).map((scope: Record<string, unknown>) => {
      const group = scope.group as { name?: string } | null
      const subject = scope.subject as { name?: string } | null
      return {
        ...scope,
        subjectName: subject?.name,
        groupName: group?.name,
      }
    })

    return NextResponse.json(enriched)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch scopes' }, { status: 500 })
  }
}
