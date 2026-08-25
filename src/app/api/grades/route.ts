import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data: student, error: studentError } = await supabase
      .from('Student')
      .select('id, name, email')
      .eq('email', 'ahmed@talib.dz')
      .single()

    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    const { data: grades, error: gradesError } = await supabase
      .from('Grade')
      .select('*, subject:Subject(id, name, code, coefficient)')
      .eq('studentId', student.id)
      .order('type', { ascending: true })

    if (gradesError) {
      return NextResponse.json({ error: 'Failed to fetch grades' }, { status: 500 })
    }

    // Sort by subject name as secondary sort
    grades.sort((a: { subject: { name: string } }, b: { subject: { name: string } }) =>
      a.subject.name.localeCompare(b.subject.name)
    )

    return NextResponse.json({
      student,
      grades,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch grades' }, { status: 500 })
  }
}
