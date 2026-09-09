import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { hashPassword } from '@/lib/password'
import { NextResponse } from 'next/server'

/**
 * POST /api/seed
 *
 * Complete rewrite (treatment):
 *  - Previously this route imported `scripts/seed.ts`, which runs PRISMA
 *    against a local SQLite file — the wrong data layer ever since the app
 *    moved to Supabase, so it failed in production.
 *  - It was also DESTRUCTIVE (deleteMany on every table) and publicly
 *    invokable: anyone could POST /api/seed and wipe the database.
 *
 * The new behavior:
 *  1. NON-DESTRUCTIVE — demo data is inserted ONLY when the target tables
 *     are still empty (first-run bootstrap). Existing data is never touched.
 *  2. Idempotent — safe to call repeatedly; repeated calls do nothing.
 *  3. Uses the privileged Supabase client (service-role key).
 *  4. Optionally bootstraps the owner account from OWNER_EMAIL /
 *     OWNER_PASSWORD env vars (hashed password). No credentials are
 *     hard-coded.
 */

const DEPARTMENT = 'اللغة العربية وآدابها'

export async function POST() {
  try {
    if (!hasServiceRoleKeySafe()) {
      return NextResponse.json(
        { error: 'Seeding requires SUPABASE_SERVICE_ROLE_KEY (set it in your environment first)' },
        { status: 503 }
      )
    }

    const admin = getSupabaseAdmin()
    const report: Record<string, unknown> = { owner: 'skipped', demoData: 'skipped' }

    // ---------- 1. Owner bootstrap (env-driven, never hard-coded) ----------
    const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase() || null
    const ownerPassword = process.env.OWNER_PASSWORD || null

    if (ownerEmail && ownerPassword && ownerPassword.length >= 6) {
      const { data: existingOwner } = await admin
        .from('UserProfile')
        .select('id')
        .ilike('email', escapeLike(ownerEmail))
        .limit(1)

      if (!existingOwner || existingOwner.length === 0) {
        const { error: ownerError } = await admin.from('UserProfile').insert({
          name: process.env.OWNER_NAME?.trim() || 'المسؤول',
          email: ownerEmail,
          username: 'owner',
          passwordHash: hashPassword(ownerPassword),
          role: 'owner',
          isOwner: true,
          department: DEPARTMENT,
          year: 1,
        })
        if (ownerError) {
          report.owner = { status: 'failed', error: ownerError.message }
        } else {
          report.owner = 'created'
        }
      } else {
        report.owner = 'already-exists'
      }
    } else {
      report.owner = 'skipped (OWNER_EMAIL / OWNER_PASSWORD not configured)'
    }

    // ---------- 2. Demo data (only when tables are empty) ----------
    const { count: groupCount } = await admin
      .from('Group')
      .select('id', { count: 'exact', head: true })

    if ((groupCount ?? 0) > 0) {
      report.demoData = 'skipped (database already contains data — nothing was deleted or overwritten)'
      return NextResponse.json({ message: 'Seed completed (non-destructive)', report })
    }

    // Group
    const { data: group } = await admin
      .from('Group')
      .insert({ id: 'grp-01', name: 'فوج 01 - قسم اللغة العربية وآدابها - سنة 2 ملمح لغة' })
      .select('id')
      .single()

    const groupId = group?.id ?? 'grp-01'

    // Students
    const students = [
      ['stu-01', 'أحمد بن علي', 'ahmed@talib.dz'],
      ['stu-02', 'فاطمة الزهراء', 'fatima@talib.dz'],
      ['stu-03', 'محمد الأمين', 'mohamed@talib.dz'],
      ['stu-04', 'مريم بوزيد', 'meriem@talib.dz'],
      ['stu-05', 'يوسف حدادي', 'youssef@talib.dz'],
      ['stu-06', 'آمنة خليفي', 'amira@talib.dz'],
      ['stu-07', 'عبد الرحمن بلقاسم', 'abdou@talib.dz'],
      ['stu-08', 'نورة مسعودي', 'noura@talib.dz'],
    ] as const

    await admin.from('Student').insert(
      students.map(([id, name, email]) => ({
        id,
        name,
        email,
        department: DEPARTMENT,
        year: 2,
        profile: 'لغة',
        semester: 1,
        groupId,
      }))
    )

    // Subjects
    const subjects = [
      ['sub-01', 'النحو والصرف', 'ARB201', 'د. محمد بن عمر', 4],
      ['sub-02', 'الأدب العربي', 'ARB202', 'د. سارة قاسمي', 3],
      ['sub-03', 'البلاغة', 'ARB203', 'أ. خالد حمداني', 3],
      ['sub-04', 'المدخل إلى علم اللسانيات', 'LIN201', 'د. نادية بلحاج', 2],
      ['sub-05', 'فقه اللغة', 'ARB204', 'أ. عبد الله مرابط', 2],
      ['sub-06', 'الحضارة الإسلامية', 'CIV201', 'د. فاطمة زهران', 2],
    ] as const

    await admin.from('Subject').insert(
      subjects.map(([id, name, code, teacherName, coefficient]) => ({
        id,
        name,
        code,
        department: DEPARTMENT,
        year: 2,
        semester: 1,
        teacherName,
        coefficient,
      }))
    )

    // Lectures (mirrors the SQL generator: coefficient >= 3 → 8 weeks, else 6)
    const lectureRows: { title: string; weekNumber: number; content: string; subjectId: string }[] = []
    for (const [id, name, , , coefficient] of subjects) {
      const weeks = (coefficient as number) >= 3 ? 8 : 6
      for (let w = 1; w <= weeks; w++) {
        lectureRows.push({
          title: `الأسبوع ${w} - ${name}`,
          weekNumber: w,
          content: `محتوى محاضرة الأسبوع ${w} في مادة ${name}. يغطي هذا الأسبوع المفاهيم الأساسية المتعلقة بالوحدة ${w} من المنهج الدراسي المعتمد.`,
          subjectId: id,
        })
      }
    }
    await admin.from('Lecture').insert(lectureRows)

    // Assignments
    const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString()
    await admin.from('Assignment').insert([
      { title: 'تمرين على الإعراب', description: 'واجب في مادة النحو والصرف. يرجى التقديم قبل الموعد النهائي.', dueDate: day(7), subjectId: 'sub-01' },
      { title: 'بحث عن شاعر عباسي', description: 'واجب في مادة الأدب العربي. يرجى التقديم قبل الموعد النهائي.', dueDate: day(14), subjectId: 'sub-02' },
      { title: 'تحليل نص بلاغي', description: 'واجب في مادة البلاغة. يرجى التقديم قبل الموعد النهائي.', dueDate: day(10), subjectId: 'sub-03' },
      { title: 'تطبيق على الأصوات اللغوية', description: 'واجب في مادة اللسانيات. يرجى التقديم قبل الموعد النهائي.', dueDate: day(5), subjectId: 'sub-04' },
      { title: 'ملخص فصل المشترك اللفظي', description: 'واجب في مادة فقه اللغة. يرجى التقديم قبل الموعد النهائي.', dueDate: day(12), subjectId: 'sub-05' },
    ])

    // Exams
    await admin.from('Exam').insert([
      { title: 'امتحان نصفي - النحو', date: '2026-10-15T08:00:00Z', room: 'قاعة 01', subjectId: 'sub-01' },
      { title: 'امتحان نصفي - الأدب', date: '2026-10-17T08:00:00Z', room: 'قاعة 03', subjectId: 'sub-02' },
      { title: 'امتحان نصفي - البلاغة', date: '2026-10-20T08:00:00Z', room: 'قاعة 02', subjectId: 'sub-03' },
      { title: 'امتحان نهائي - النحو', date: '2027-01-10T08:00:00Z', room: 'قاعة A', subjectId: 'sub-01' },
      { title: 'امتحان نهائي - الأدب', date: '2027-01-14T08:00:00Z', room: 'قاعة B', subjectId: 'sub-02' },
      { title: 'امتحان نهائي - البلاغة', date: '2027-01-18T08:00:00Z', room: 'قاعة A', subjectId: 'sub-03' },
    ])

    // Grades for the demo student
    const gradeRows: { value: number; type: string; subjectId: string; studentId: string; max: number }[] = []
    const demoValues: Record<string, [number, number]> = {
      'sub-01': [14.5, 13.0],
      'sub-02': [16.0, 15.5],
      'sub-03': [12.5, 11.0],
      'sub-04': [15.0, 14.0],
      'sub-05': [13.5, 12.0],
      'sub-06': [17.0, 16.0],
    }
    for (const [subjectId, [continuous, final]] of Object.entries(demoValues)) {
      gradeRows.push({ value: continuous, type: 'مستمر', subjectId, studentId: 'stu-01', max: 20 })
      gradeRows.push({ value: final, type: 'امتحان', subjectId, studentId: 'stu-01', max: 20 })
    }
    await admin.from('Grade').insert(gradeRows)

    // Schedule
    await admin.from('ScheduleEntry').insert([
      { day: 'الأحد', startTime: '08:00', endTime: '10:00', room: 'قاعة 01', type: 'محاضرة', subjectId: 'sub-01' },
      { day: 'الأحد', startTime: '10:15', endTime: '12:15', room: 'قاعة 03', type: 'محاضرة', subjectId: 'sub-02' },
      { day: 'الأحد', startTime: '13:00', endTime: '14:30', room: 'قاعة 05', type: 'تطبيقي', subjectId: 'sub-03' },
      { day: 'الاثنين', startTime: '08:00', endTime: '10:00', room: 'قاعة 02', type: 'محاضرة', subjectId: 'sub-04' },
      { day: 'الاثنين', startTime: '10:15', endTime: '12:15', room: 'قاعة 04', type: 'محاضرة', subjectId: 'sub-05' },
      { day: 'الثلاثاء', startTime: '08:00', endTime: '10:00', room: 'قاعة 01', type: 'محاضرة', subjectId: 'sub-06' },
      { day: 'الثلاثاء', startTime: '10:15', endTime: '12:15', room: 'قاعة 06', type: 'تطبيقي', subjectId: 'sub-01' },
      { day: 'الأربعاء', startTime: '08:00', endTime: '10:00', room: 'قاعة 05', type: 'تطبيقي', subjectId: 'sub-02' },
      { day: 'الأربعاء', startTime: '10:15', endTime: '12:15', room: 'قاعة 02', type: 'محاضرة', subjectId: 'sub-03' },
      { day: 'الخميس', startTime: '08:00', endTime: '10:00', room: 'قاعة 03', type: 'أعمال موجهة', subjectId: 'sub-04' },
      { day: 'الخميس', startTime: '10:15', endTime: '12:15', room: 'قاعة 04', type: 'تطبيقي', subjectId: 'sub-06' },
    ])

    // Announcements
    await admin.from('Announcement').insert([
      { title: 'بداية التسجيل للفصل الثاني', content: 'يبدأ التسجيل للفصل الدراسي الثاني يوم 15 يناير 2027. يرجى مراجعة المرشد الدراسي.', pinned: true },
      { title: 'تأجيل امتحان النحو', content: 'تم تأجيل امتحان مادة النحو والصرف الذي كان مقرراً يوم 15 أكتوبر إلى يوم 18 أكتوبر بسبب ظروف طارئة.', pinned: true },
      { title: 'ورشة علمية في اللسانيات', content: 'تستضيف القسم ورشة علمية حول اللسانيات التطبيقية يوم الأربعاء القادم في قاعة المحاضرات الكبرى.', pinned: false },
      { title: 'مكتبة القسم متاحة', content: 'مكتبة القسم مفتوحة يومياً من الساعة 8 صباحاً حتى 4 مساء. يمكنكم الاستفادة من المراجع والكتب المتاحة.', pinned: false },
    ])

    report.demoData = {
      status: 'inserted',
      groups: 1,
      students: students.length,
      subjects: subjects.length,
      lectures: lectureRows.length,
      grades: gradeRows.length,
      scheduleEntries: 11,
      announcements: 4,
    }

    return NextResponse.json({ message: 'Seed completed successfully (non-destructive)', report })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: 'Failed to run seed' }, { status: 500 })
  }
}

function hasServiceRoleKeySafe(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (ch) => '\\' + ch)
}
