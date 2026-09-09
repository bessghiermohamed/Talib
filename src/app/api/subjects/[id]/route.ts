import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

/**
 * GET /api/subjects/[id]
 *
 * Fix: relations are now selected with lowercase aliases
 * (lectures / assignments / exams) matching what CourseDetailView expects.
 * The previous version returned PostgREST's capitalized keys
 * (Lecture / Assignment / Exam) which crashed the detail view
 * on `subject.lectures.length`.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data, error } = await supabase
      .from('Subject')
      .select('*, lectures:Lecture(*, files:File(count)), assignments:Assignment(*), exams:Exam(*)')
      .eq('id', id)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Subject not found' }, { status: 404 })
    }

    // Sort nested relations client-side since PostgREST doesn't support
    // nested ordering (kept from the original logic, keys renamed).
    if (data.lectures) {
      data.lectures.sort(
        (a: { weekNumber: number }, b: { weekNumber: number }) => a.weekNumber - b.weekNumber
      )
    }
    if (data.assignments) {
      data.assignments.sort(
        (a: { dueDate: string | null }, b: { dueDate: string | null }) =>
          (a.dueDate ?? '').localeCompare(b.dueDate ?? '')
      )
    }
    if (data.exams) {
      data.exams.sort(
        (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date)
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subject' }, { status: 500 })
  }
}
