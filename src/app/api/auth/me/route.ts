import { NextResponse } from 'next/server'

export async function GET() {
  // Not needed for now — client-side state handles auth
  return NextResponse.json({ message: 'Auth is handled client-side via Zustand' })
}
