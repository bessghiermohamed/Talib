import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const exams = await db.exam.findMany({
      include: {
        subject: {
          select: { id: true, name: true, code: true },
        },
      },
      orderBy: { date: 'asc' },
    })

    return NextResponse.json(exams)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 })
  }
}
