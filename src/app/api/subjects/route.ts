import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('Subject')
      .select('*, Lecture(count)')
      .order('name', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { data, error } = await supabase
      .from('Subject')
      .insert({
        name: body.name,
        code: body.code || null,
        teacherName: body.teacherName || null,
        coefficient: body.coefficient || 3,
        department: body.department || 'عام',
        year: body.year || 1,
        semester: body.semester || 1,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
  }
}
