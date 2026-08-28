import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { name, email, username, password, serialNumber, department, year } = await request.json()

    // Validation
    if (!name || !email || !username || !password || !serialNumber || !department || !year) {
      return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 })
    }

    // Check if email already exists
    const { data: existingEmail } = await supabase
      .from('UserProfile')
      .select('id')
      .eq('email', email)
      .single()

    if (existingEmail) {
      return NextResponse.json({ error: 'البريد الإلكتروني مستخدم بالفعل' }, { status: 409 })
    }

    // Check if username already exists
    const { data: existingUsername } = await supabase
      .from('UserProfile')
      .select('id')
      .eq('username', username)
      .single()

    if (existingUsername) {
      return NextResponse.json({ error: 'اسم المستخدم مستخدم بالفعل' }, { status: 409 })
    }

    // Create UserProfile
    const { data: newUser, error: insertError } = await supabase
      .from('UserProfile')
      .insert({
        name,
        email,
        username,
        password, // No hashing for now
        serialNumber,
        department,
        year,
        role: 'student',
        isOwner: false,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Insert error:', insertError)
      return NextResponse.json({ error: 'فشل إنشاء الحساب' }, { status: 500 })
    }

    // Try to link with existing Student record by email
    await supabase
      .from('Student')
      .update({ name })
      .eq('email', email)

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser

    return NextResponse.json({ user: userWithoutPassword })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'حدث خطأ في إنشاء الحساب' }, { status: 500 })
  }
}
