import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

/**
 * GET /api/subjects
 *
 * Fix: the Supabase migration kept the Prisma response shape out of sync —
 * PostgREST returns `Lecture: [{ count }]` while the frontend
 * (CoursesView, AdminDashboard) expects `_count: { lectures }`, which used
 * to crash the courses screen with a TypeError. The response is now
 * normalized to the shape the frontend expects.
 */
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('Subject')
      .select('*, lectures:Lecture(count)')
      .order('name', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
    }

    const normalized = (data || []).map((s: Record<string, unknown>) => {
      const lectures = s.lectures as { count: number }[] | null
      return {
        ...s,
        _count: { lectures: Number(lectures?.[0]?.count ?? 0) },
      }
    })

    return NextResponse.json(normalized)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // ---- Validation (previously missing — invalid payloads produced raw 500s) ----
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (!name) {
      return NextResponse.json({ error: 'اسم المقياس مطلوب' }, { status: 400 })
    }

    const year = parseInt(String(body?.year ?? 1), 10)
    if (!Number.isInteger(year) || year < 1 || year > 5) {
      return NextResponse.json({ error: 'السنة يجب أن تكون بين 1 و 5' }, { status: 400 })
    }
    const semester = parseInt(String(body?.semester ?? 1), 10)
    if (!Number.isInteger(semester) || semester < 1 || semester > 2) {
      return NextResponse.json({ error: 'الفصل يجب أن يكون 1 أو 2' }, { status: 400 })
    }
    const coefficient = parseInt(String(body?.coefficient ?? 3), 10)
    if (!Number.isInteger(coefficient) || coefficient < 1 || coefficient > 6) {
      return NextResponse.json({ error: 'المعامل يجب أن يكون بين 1 و 6' }, { status: 400 })
    }

    const admin = getSupabaseAdmin()
    const { data, error } = await admin
      .from('Subject')
      .insert({
        name,
        code: body?.code ? String(body.code).trim() : null,
        teacherName: body?.teacherName ? String(body.teacherName).trim() : null,
        coefficient,
        department: body?.department ? String(body.department).trim() : 'عام',
        year,
        semester,
        description: body?.description ? String(body.description).trim() : null,
      })
      .select()
      .single()

    if (error) {
      console.error('Subject insert error:', error)
      return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
  }
}
