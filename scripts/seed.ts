/**
 * LOCAL DEVELOPMENT SEED (Prisma + SQLite only).
 * Production/demo seeding against Supabase is handled by POST /api/seed
 * (non-destructive, Supabase-based) — this script is kept for offline dev.
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // تنظيف قاعدة البيانات
  await prisma.announcement.deleteMany()
  await prisma.grade.deleteMany()
  await prisma.scheduleEntry.deleteMany()
  await prisma.exam.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.file.deleteMany()
  await prisma.lecture.deleteMany()
  await prisma.student.deleteMany()
  await prisma.subject.deleteMany()
  await prisma.group.deleteMany()

  // إنشاء فوج
  const group = await prisma.group.create({
    data: { name: 'فوج 01 - قسم اللغة العربية وآدابها - سنة 2 ملمح لغة' },
  })

  // إنشاء طلاب
  const students = await Promise.all([
    prisma.student.create({ data: { name: 'أحمد بن علي', email: 'ahmed@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'فاطمة الزهراء', email: 'fatima@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'محمد الأمين', email: 'mohamed@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'مريم بوزيد', email: 'meriem@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'يوسف حدادي', email: 'youssef@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'آمنة خليفي', email: 'amira@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'عبد الرحمن بلقاسم', email: 'abdou@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
    prisma.student.create({ data: { name: 'نورة مسعودي', email: 'noura@talib.dz', department: 'اللغة العربية وآدابها', year: 2, profile: 'لغة', semester: 1, groupId: group.id } }),
  ])

  // إنشاء المواد الدراسية
  const subjects = await Promise.all([
    prisma.subject.create({ data: { name: 'النحو والصرف', code: 'ARB201', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'د. محمد بن عمر', coefficient: 4 } }),
    prisma.subject.create({ data: { name: 'الأدب العربي', code: 'ARB202', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'د. سارة قاسمي', coefficient: 3 } }),
    prisma.subject.create({ data: { name: 'البلاغة', code: 'ARB203', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'أ. خالد حمداني', coefficient: 3 } }),
    prisma.subject.create({ data: { name: 'المدخل إلى علم اللسانيات', code: 'LIN201', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'د. نادية بلحاج', coefficient: 2 } }),
    prisma.subject.create({ data: { name: 'فقه اللغة', code: 'ARB204', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'أ. عبد الله مرابط', coefficient: 2 } }),
    prisma.subject.create({ data: { name: 'الحضارة الإسلامية', code: 'CIV201', department: 'اللغة العربية وآدابها', year: 2, semester: 1, teacherName: 'د. فاطمة زهران', coefficient: 2 } }),
  ])

  // إنشاء محاضرات لكل مادة
  for (const subject of subjects) {
    const lectureCount = subject.coefficient >= 3 ? 8 : 6
    for (let w = 1; w <= lectureCount; w++) {
      await prisma.lecture.create({
        data: {
          title: `الأسبوع ${w} - ${subject.name}`,
          weekNumber: w,
          content: `محتوى محاضرة الأسبوع ${w} في مادة ${subject.name}. يغطي هذا الأسبوع المفاهيم الأساسية المتعلقة بالوحدة ${w} من المنهج الدراسي المعتمد.`,
          subjectId: subject.id,
        },
      })
    }
  }

  // إنشاء واجبات
  const assignments = [
    { title: 'تمرين على الإعراب', subjectIdx: 0, dueDays: 7 },
    { title: 'بحث عن شاعر عباسي', subjectIdx: 1, dueDays: 14 },
    { title: 'تحليل نص بلاغي', subjectIdx: 2, dueDays: 10 },
    { title: 'تطبيق على الأصوات اللغوية', subjectIdx: 3, dueDays: 5 },
    { title: 'ملخص فصل المشترك اللفظي', subjectIdx: 4, dueDays: 12 },
  ]
  for (const a of assignments) {
    await prisma.assignment.create({
      data: {
        title: a.title,
        description: `واجب في مادة ${subjects[a.subjectIdx].name}. يرجى التقديم قبل الموعد النهائي.`,
        dueDate: new Date(Date.now() + a.dueDays * 86400000),
        subjectId: subjects[a.subjectIdx].id,
      },
    })
  }

  // إنشاء امتحانات
  const exams = [
    { title: 'امتحان نصفي - النحو', date: '2026-10-15', room: 'قاعة 01', subjectIdx: 0 },
    { title: 'امتحان نصفي - الأدب', date: '2026-10-17', room: 'قاعة 03', subjectIdx: 1 },
    { title: 'امتحان نصفي - البلاغة', date: '2026-10-20', room: 'قاعة 02', subjectIdx: 2 },
    { title: 'امتحان نهائي - النحو', date: '2027-01-10', room: 'قاعة A', subjectIdx: 0 },
    { title: 'امتحان نهائي - الأدب', date: '2027-01-14', room: 'قاعة B', subjectIdx: 1 },
    { title: 'امتحان نهائي - البلاغة', date: '2027-01-18', room: 'قاعة A', subjectIdx: 2 },
  ]
  for (const e of exams) {
    await prisma.exam.create({
      data: {
        title: e.title,
        date: new Date(e.date + 'T08:00:00'),
        room: e.room,
        subjectId: subjects[e.subjectIdx].id,
      },
    })
  }

  // إنشاء علامات للطالب الأول
  for (const subject of subjects) {
    const continuousGrade = Math.round((12 + Math.random() * 6) * 10) / 10
    const examGrade = Math.round((10 + Math.random() * 8) * 10) / 10
    await prisma.grade.create({
      data: { value: continuousGrade, type: 'مستمر', max: 20, subjectId: subject.id, studentId: students[0].id },
    })
    await prisma.grade.create({
      data: { value: examGrade, type: 'امتحان', max: 20, subjectId: subject.id, studentId: students[0].id },
    })
  }

  // إنشاء جدول
  const schedule = [
    { day: 'الأحد', startTime: '08:00', endTime: '10:00', subjectIdx: 0, type: 'محاضرة', room: 'قاعة 01' },
    { day: 'الأحد', startTime: '10:15', endTime: '12:15', subjectIdx: 1, type: 'محاضرة', room: 'قاعة 03' },
    { day: 'الأحد', startTime: '13:00', endTime: '14:30', subjectIdx: 2, type: 'تطبيقي', room: 'قاعة 05' },
    { day: 'الاثنين', startTime: '08:00', endTime: '10:00', subjectIdx: 3, type: 'محاضرة', room: 'قاعة 02' },
    { day: 'الاثنين', startTime: '10:15', endTime: '12:15', subjectIdx: 4, type: 'محاضرة', room: 'قاعة 04' },
    { day: 'الثلاثاء', startTime: '08:00', endTime: '10:00', subjectIdx: 5, type: 'محاضرة', room: 'قاعة 01' },
    { day: 'الثلاثاء', startTime: '10:15', endTime: '12:15', subjectIdx: 0, type: 'تطبيقي', room: 'قاعة 06' },
    { day: 'الأربعاء', startTime: '08:00', endTime: '10:00', subjectIdx: 1, type: 'تطبيقي', room: 'قاعة 05' },
    { day: 'الأربعاء', startTime: '10:15', endTime: '12:15', subjectIdx: 2, type: 'محاضرة', room: 'قاعة 02' },
    { day: 'الخميس', startTime: '08:00', endTime: '10:00', subjectIdx: 3, type: 'أعمال موجهة', room: 'قاعة 03' },
    { day: 'الخميس', startTime: '10:15', endTime: '12:15', subjectIdx: 5, type: 'تطبيقي', room: 'قاعة 04' },
  ]
  for (const s of schedule) {
    await prisma.scheduleEntry.create({
      data: { day: s.day, startTime: s.startTime, endTime: s.endTime, type: s.type, room: s.room, subjectId: subjects[s.subjectIdx].id },
    })
  }

  // إنشاء إعلانات
  const announcements = [
    { title: 'بداية التسجيل للفصل الثاني', content: 'يبدأ التسجيل للفصل الدراسي الثاني يوم 15 يناير 2027. يرجى مراجعة المرشد الدراسي.', pinned: true },
    { title: 'تأجيل امتحان النحو', content: 'تم تأجيل امتحان مادة النحو والصرف الذي كان مقرراً يوم 15 أكتوبر إلى يوم 18 أكتوبر بسبب ظروف طارئة.', pinned: true },
    { title: 'ورشة علمية في اللسانيات', content: 'تستضيف القسم ورشة علمية حول اللسانيات التطبيقية يوم الأربعاء القادم في قاعة المحاضرات الكبرى.', pinned: false },
    { title: 'مكتبة القسم متاحة', content: 'مكتبة القسم مفتوحة يومياً من الساعة 8 صباحاً حتى 4 مساءً. يمكنكم الاستفادة من المراجع والكتب المتاحة.', pinned: false },
  ]
  for (const a of announcements) {
    await prisma.announcement.create({ data: a })
  }

  console.log('✅ Seed completed successfully!')
  console.log(`  📚 ${subjects.length} مواد دراسية`)
  console.log(`  📝 ${await prisma.lecture.count()} محاضرة`)
  console.log(`  📋 ${await prisma.assignment.count()} واجبات`)
  console.log(`  📄 ${await prisma.exam.count()} امتحانات`)
  console.log(`  📊 ${await prisma.grade.count()} علامات`)
  console.log(`  📅 ${await prisma.scheduleEntry.count()} حصص جدول`)
  console.log(`  📢 ${await prisma.announcement.count()} إعلانات`)
  console.log(`  👥 ${students.length} طلاب`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
