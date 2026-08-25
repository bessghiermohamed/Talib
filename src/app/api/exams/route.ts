import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('Exam')
      .select('*, subject:Subject(id, name, code)')
      .order('date', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 })
  }
}
