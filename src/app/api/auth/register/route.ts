import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { hashPassword } from '@/lib/password'
import { isNetworkError, DB_UNREACHABLE_MESSAGE } from '@/lib/api-utils'
import { NextRequest, NextResponse } from 'next/server'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_RE = /^[a-zA-Z0-9_]+$/

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (ch) => '\\' + ch)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      username,
      password,
      serialNumber,
      department,
      year,
    } = body ?? {}

    // ---- Validation (fail fast, in Arabic to match the UI) ----
    if (!name || !email || !username || !password || !serialNumber || !department || !year) {
      return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 })
    }

    const normalizedName = String(name).trim()
    const normalizedEmail = String(email).trim().toLowerCase()
    const normalizedUsername = String(username).trim()
    const parsedYear = parseInt(String(year), 10)

    if (normalizedName.length < 2) {
      return NextResponse.json({ error: 'الاسم قصير جداً' }, { status: 400 })
    }
    if (!EMAIL_RE.test(normalizedEmail)) {
      return NextResponse.json({ error: 'صيغة البريد الإلكتروني غير صحيحة' }, { status: 400 })
    }
    if (!USERNAME_RE.test(normalizedUsername)) {
      return NextResponse.json({ error: 'اسم المستخدم يُسمح فيه فقط بالحروف اللاتينية والأرقام والشرطة السفلية' }, { status: 400 })
    }
    if (String(password).length < 6) {
      return NextResponse.json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' }, { status: 400 })
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
      return NextResponse.json({ error: 'السنة الدراسية يجب أن تكون بين 1 و 5' }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    // ---- Uniqueness checks (case-insensitive for email) ----
    const { data: existingEmail, error: emailCheckError } = await admin
      .from('UserProfile')
      .select('id')
      .ilike('email', escapeLike(normalizedEmail))
      .limit(1)

    if (emailCheckError && isNetworkError(emailCheckError)) {
      return NextResponse.json({ error: DB_UNREACHABLE_MESSAGE }, { status: 503 })
    }

    if (existingEmail && existingEmail.length > 0) {
      return NextResponse.json({ error: 'البريد الإلكتروني مستخدم بالفعل' }, { status: 409 })
    }

    const { data: existingUsername } = await admin
      .from('UserProfile')
      .select('id')
      .eq('username', normalizedUsername)
      .limit(1)

    if (existingUsername && existingUsername.length > 0) {
      return NextResponse.json({ error: 'اسم المستخدم مستخدم بالفعل' }, { status: 409 })
    }

    // ---- Create the account (password is stored hashed, never in plaintext) ----
    const { data: newUser, error: insertError } = await admin
      .from('UserProfile')
      .insert({
        name: normalizedName,
        email: normalizedEmail,
        username: normalizedUsername,
        passwordHash: hashPassword(String(password)),
        serialNumber: String(serialNumber).trim(),
        department: String(department).trim(),
        year: parsedYear,
        role: 'student',
        isOwner: false,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Insert error:', insertError)
      // PGRST204 => a column referenced by this insert does not exist in the
      // deployed table — the schema migration has not been applied yet.
      if (String(insertError.code) === '42703' || /column/i.test(String(insertError.message))) {
        return NextResponse.json(
          { error: 'قاعدة البيانات تحتاج تحديثاً: شغّل supabase/schema-v3.sql في SQL Editor (أعمدة ناقصة في UserProfile)' },
          { status: 503 }
        )
      }
      return NextResponse.json({ error: 'فشل إنشاء الحساب' }, { status: 500 })
    }

    // ---- Link / create the linked Student record so the academic views
    // (grades, group) work for this user from day one. ----
    try {
      const { data: existingStudent } = await admin
        .from('Student')
        .select('id')
        .ilike('email', escapeLike(normalizedEmail))
        .limit(1)

      if (existingStudent && existingStudent.length > 0) {
        await admin
          .from('Student')
          .update({ name: normalizedName, department: String(department).trim(), year: parsedYear })
          .eq('id', existingStudent[0].id)
      } else {
        await admin.from('Student').insert({
          name: normalizedName,
          email: normalizedEmail,
          department: String(department).trim(),
          year: parsedYear,
          profile: 'عام',
          semester: 1,
        })
      }
    } catch (studentLinkError) {
      // Non-blocking: the account exists, the academic profile can be repaired later.
      console.warn('Student record linking failed (non-blocking):', studentLinkError)
    }

    // Return user without any password material
    const { password: _legacyPassword, passwordHash: _passwordHash, ...safeUser } = newUser

    return NextResponse.json({ user: safeUser }, { status: 201 })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'حدث خطأ في إنشاء الحساب' }, { status: 500 })
  }
}
