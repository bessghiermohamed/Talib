import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const subjects = await db.subject.findMany({
      include: {
        _count: {
          select: { lectures: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(subjects)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const subject = await db.subject.create({
      data: {
        name: body.name,
        code: body.code || null,
        teacherName: body.teacherName || null,
        coefficient: body.coefficient || 3,
        department: body.department || 'عام',
        year: body.year || 1,
        semester: body.semester || 1,
      },
    })
    return NextResponse.json(subject, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
  }
}
