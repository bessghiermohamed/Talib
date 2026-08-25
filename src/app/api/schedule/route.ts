import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const schedule = await db.scheduleEntry.findMany({
      include: {
        subject: {
          select: { id: true, name: true, code: true },
        },
      },
      orderBy: [
        { day: 'asc' },
        { startTime: 'asc' },
      ],
    })

    return NextResponse.json(schedule)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
  }
}
