import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

/**
 * GET /api/lectures/[id]
 *
 * Fix: the files relation is now aliased to `files` (PostgREST returned the
 * capitalized `File` key, which crashed LectureDetailView on
 * `lecture.files.length`). The subject relation is aliased as well.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data, error } = await supabase
      .from('Lecture')
      .select('*, subject:Subject(id, name, code), files:File(*)')
      .eq('id', id)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
    }

    // Sort files by createdAt (kept from the original logic, key renamed)
    if (data.files) {
      data.files.sort((a: { createdAt: string }, b: { createdAt: string }) =>
        a.createdAt.localeCompare(b.createdAt)
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch lecture' }, { status: 500 })
  }
}
