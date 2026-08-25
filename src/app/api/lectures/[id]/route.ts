import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const lecture = await db.lecture.findUnique({
      where: { id },
      include: {
        subject: {
          select: { id: true, name: true, code: true },
        },
        files: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!lecture) {
      return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
    }

    return NextResponse.json(lecture)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch lecture' }, { status: 500 })
  }
}
