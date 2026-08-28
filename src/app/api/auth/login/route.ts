import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, { status: 400 })
    }

    // Fetch user by email
    const { data: user, error: userError } = await supabase
      .from('UserProfile')
      .select('*')
      .eq('email', email)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'بريد إلكتروني أو كلمة مرور خاطئة' }, { status: 401 })
    }

    // Simple password comparison (no hashing for now)
    if (user.password !== password) {
      return NextResponse.json({ error: 'بريد إلكتروني أو كلمة مرور خاطئة' }, { status: 401 })
    }

    // Fetch supervision scopes
    const { data: scopes, error: scopesError } = await supabase
      .from('SupervisionScope')
      .select('*')
      .eq('supervisorId', user.id)

    // Fetch joined data for scopes
    const enrichedScopes = (scopes || []).map((scope: Record<string, unknown>) => {
      const s = scope as {
        id: string; supervisorId: string; scopeType: string; department?: string;
        year?: number; semester?: number; groupId?: string; subjectId?: string;
        subjectName?: string; groupName?: string;
      }
      return s
    })

    if (scopesError) {
      console.error('Error fetching scopes:', scopesError)
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword,
      scopes: enrichedScopes,
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'حدث خطأ في تسجيل الدخول' }, { status: 500 })
  }
}
