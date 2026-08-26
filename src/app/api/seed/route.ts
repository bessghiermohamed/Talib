import { NextResponse } from 'next/server'

export async function POST() {
  try {
    await import('../../../../scripts/seed')
    return NextResponse.json({ message: 'Seed completed successfully' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to run seed' }, { status: 500 })
  }
}
