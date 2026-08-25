import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data, error } = await supabase
      .from('Subject')
      .select('*, Lecture(*, File(count)), Assignment(*), Exam(*)')
      .eq('id', id)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Subject not found' }, { status: 404 })
    }

    // Sort nested relations client-side since Supabase doesn't support nested ordering
    if (data.Lecture) {
      data.Lecture.sort((a: { weekNumber: number }, b: { weekNumber: number }) =>
        a.weekNumber - b.weekNumber
      )
    }
    if (data.Assignment) {
      data.Assignment.sort((a: { dueDate: string }, b: { dueDate: string }) =>
        a.dueDate.localeCompare(b.dueDate)
      )
    }
    if (data.Exam) {
      data.Exam.sort((a: { date: string }, b: { date: string }) =>
        a.date.localeCompare(b.date)
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subject' }, { status: 500 })
  }
}
