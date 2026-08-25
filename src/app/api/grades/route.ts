import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const student = await db.student.findUnique({
      where: { email: 'ahmed@talib.dz' },
      select: { id: true, name: true, email: true },
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    const grades = await db.grade.findMany({
      where: { studentId: student.id },
      include: {
        subject: {
          select: { id: true, name: true, code: true, coefficient: true },
        },
      },
      orderBy: [{ subject: { name: 'asc' } }, { type: 'asc' }],
    })

    return NextResponse.json({
      student,
      grades,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch grades' }, { status: 500 })
  }
}
