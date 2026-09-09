import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { verifyPassword, hashPassword, isHashedPassword } from '@/lib/password'
import { isNetworkError, DB_UNREACHABLE_MESSAGE } from '@/lib/api-utils'
import { NextRequest, NextResponse } from 'next/server'

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (ch) => '\\' + ch)
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, { status: 400 })
    }

    const normalizedEmail = String(email).trim().toLowerCase()

    // Fetch user by email (case-insensitive) using the privileged client so
    // the password columns are readable even after RLS hardening (schema-v3).
    const admin = getSupabaseAdmin()
    const { data: user, error: userError } = await admin
      .from('UserProfile')
      .select('*')
      .ilike('email', escapeLike(normalizedEmail))
      .limit(1)

    const found = user && user.length > 0 ? user[0] : null

    // Distinguish "database unreachable" from "bad credentials" so a paused
    // Supabase project doesn't masquerade as a wrong password.
    if (userError && isNetworkError(userError)) {
      return NextResponse.json({ error: DB_UNREACHABLE_MESSAGE }, { status: 503 })
    }

    if (userError || !found) {
      return NextResponse.json({ error: 'بريد إلكتروني أو كلمة مرور خاطئة' }, { status: 401 })
    }

    // Verify against the hashed password (passwordHash) with legacy plaintext
    // fallback (old accounts stored the password in a `password` column).
    const stored = found.passwordHash ?? found.password
    if (!verifyPassword(password, stored)) {
      return NextResponse.json({ error: 'بريد إلكتروني أو كلمة مرور خاطئة' }, { status: 401 })
    }

    // Best-effort upgrade: hash legacy plaintext passwords on first login.
    if (!isHashedPassword(found.passwordHash) && !found.passwordHash) {
      try {
        await admin
          .from('UserProfile')
          .update({ passwordHash: hashPassword(password) })
          .eq('id', found.id)
      } catch (upgradeError) {
        console.warn('Password upgrade failed (non-blocking):', upgradeError)
      }
    }

    // Fetch supervision scopes with readable labels (group / subject names).
    const { data: scopes } = await admin
      .from('SupervisionScope')
      .select('*, group:Group(id, name), subject:Subject(id, name)')
      .eq('supervisorId', found.id)

    const enrichedScopes = (scopes || []).map((scope: Record<string, unknown>) => {
      const group = scope.group as { name?: string } | null
      const subject = scope.subject as { name?: string } | null
      return {
        id: scope.id as string,
        supervisorId: scope.supervisorId as string,
        scopeType: scope.scopeType as string,
        department: (scope.department ?? undefined) as string | undefined,
        year: (scope.year ?? undefined) as number | undefined,
        semester: (scope.semester ?? undefined) as number | undefined,
        groupId: (scope.groupId ?? undefined) as string | undefined,
        subjectId: (scope.subjectId ?? undefined) as string | undefined,
        subjectName: subject?.name,
        groupName: group?.name,
      }
    })

    // Merge academic profile from the linked Student record so the UI shows
    // real data instead of demo placeholders.
    let studentData: Record<string, unknown> | null = null
    try {
      const { data: student } = await admin
        .from('Student')
        .select('id, name, email, department, year, groupId, group:Group(id, name)')
        .ilike('email', escapeLike(normalizedEmail))
        .limit(1)
      studentData = student && student.length > 0 ? student[0] : null
    } catch (studentFetchError) {
      console.warn('Student profile merge failed (non-blocking):', studentFetchError)
    }

    const student = studentData as
      | { id: string; name: string; department: string | null; year: number | null; groupId: string | null; group: { name: string } | null }
      | null

    // Return user without any password material
    const { password: _legacyPassword, passwordHash: _passwordHash, ...safeUser } = found
    const mergedUser = {
      ...safeUser,
      name: found.name || student?.name || '',
      department: found.department || student?.department || undefined,
      year: found.year ?? student?.year ?? undefined,
      groupId: found.groupId ?? student?.groupId ?? undefined,
      groupName: student?.group?.name ?? undefined,
      studentId: student?.id ?? undefined,
    }

    return NextResponse.json({
      user: mergedUser,
      scopes: enrichedScopes,
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'حدث خطأ في تسجيل الدخول' }, { status: 500 })
  }
}
