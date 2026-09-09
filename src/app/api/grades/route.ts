import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/grades?email=...
 *
 * Fix: this route previously hard-coded the demo student 'ahmed@talib.dz',
 * so EVERY logged-in student saw Ahmed's grades. It now requires the
 * caller's email (sent by GradesView from the authenticated user) and
 * returns an empty-but-valid payload when the student has no grades yet.
 */
function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (ch) => '\\' + ch)
}

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email')
    if (!email) {
      return NextResponse.json(
        { error: 'email query parameter is required (the logged-in student email)' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    const { data: students, error: studentError } = await supabase
      .from('Student')
      .select('id, name, email')
      .ilike('email', escapeLike(normalizedEmail))
      .limit(1)

    const student = students && students.length > 0 ? students[0] : null

    if (studentError) {
      console.error('Grades student lookup error:', studentError)
      return NextResponse.json({ error: 'Failed to fetch student' }, { status: 500 })
    }

    // No linked Student record yet (e.g. account created before the fix) —
    // return an empty valid structure instead of a 404, so the UI shows the
    // "no grades" state rather than an error.
    if (!student) {
      return NextResponse.json({ student: null, grades: [] })
    }

    const { data: grades, error: gradesError } = await supabase
      .from('Grade')
      .select('*, subject:Subject(id, name, code, coefficient)')
      .eq('studentId', student.id)
      .order('type', { ascending: true })

    if (gradesError) {
      return NextResponse.json({ error: 'Failed to fetch grades' }, { status: 500 })
    }

    const sorted = (grades || []).sort(
      (a: { subject: { name: string } }, b: { subject: { name: string } }) =>
        a.subject.name.localeCompare(b.subject.name)
    )

    return NextResponse.json({
      student,
      grades: sorted,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch grades' }, { status: 500 })
  }
}
