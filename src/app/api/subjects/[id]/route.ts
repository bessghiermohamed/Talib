import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const subject = await db.subject.findUnique({
      where: { id },
      include: {
        lectures: {
          orderBy: { weekNumber: 'asc' },
          include: {
            _count: {
              select: { files: true },
            },
          },
        },
        assignments: {
          orderBy: { dueDate: 'asc' },
        },
        exams: {
          orderBy: { date: 'asc' },
        },
      },
    })

    if (!subject) {
      return NextResponse.json({ error: 'Subject not found' }, { status: 404 })
    }

    return NextResponse.json(subject)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subject' }, { status: 500 })
  }
}
