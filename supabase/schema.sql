-- ===================================================
-- طالب | Talib - Supabase Database Schema
-- شغّل هذا في SQL Editor في لوحة تحكم Supabase
-- ===================================================

-- إنشاء جدول الفوج
CREATE TABLE IF NOT EXISTS "Group" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الطالب
CREATE TABLE IF NOT EXISTS "Student" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "department" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "profile" TEXT DEFAULT 'عام',
  "semester" INTEGER DEFAULT 1,
  "groupId" TEXT REFERENCES "Group"("id") ON DELETE SET NULL,
  "createdAt" TIMESTAMPTZ DEFAULT now(),
  "updatedAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول المواد الدراسية
CREATE TABLE IF NOT EXISTS "Subject" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "code" TEXT,
  "department" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "semester" INTEGER NOT NULL,
  "teacherName" TEXT,
  "coefficient" INTEGER DEFAULT 3,
  "description" TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT now(),
  "updatedAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول المحاضرات
CREATE TABLE IF NOT EXISTS "Lecture" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "weekNumber" INTEGER NOT NULL,
  "content" TEXT,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الملفات
CREATE TABLE IF NOT EXISTS "File" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "type" TEXT DEFAULT 'pdf',
  "url" TEXT NOT NULL,
  "size" INTEGER,
  "lectureId" TEXT NOT NULL REFERENCES "Lecture"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الواجبات
CREATE TABLE IF NOT EXISTS "Assignment" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "description" TEXT,
  "dueDate" TIMESTAMPTZ,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الامتحانات
CREATE TABLE IF NOT EXISTS "Exam" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "date" TIMESTAMPTZ NOT NULL,
  "room" TEXT,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول العلامات
CREATE TABLE IF NOT EXISTS "Grade" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "value" REAL NOT NULL,
  "type" TEXT DEFAULT 'مستمر',
  "max" REAL DEFAULT 20,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الإعلانات
CREATE TABLE IF NOT EXISTS "Announcement" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "pinned" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMPTZ DEFAULT now()
);

-- إنشاء جدول الجدول
CREATE TABLE IF NOT EXISTS "ScheduleEntry" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "day" TEXT NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "room" TEXT,
  "type" TEXT DEFAULT 'محاضرة',
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE
);

-- ===================================================
-- فتح صلاحيات القراءة للعموم (RLS)
-- ===================================================

ALTER TABLE "Group" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Student" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subject" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Lecture" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "File" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Assignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Exam" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Grade" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Announcement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ScheduleEntry" ENABLE ROW LEVEL SECURITY;

-- سياسة قراءة للجميع
CREATE POLICY "Public read" ON "Group" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Student" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Subject" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Lecture" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "File" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Assignment" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Exam" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Grade" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "Announcement" FOR SELECT USING (true);
CREATE POLICY "Public read" ON "ScheduleEntry" FOR SELECT USING (true);

-- سياسة إدارة كاملة (للمسؤول)
CREATE POLICY "Admin full" ON "Subject" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Lecture" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Assignment" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Exam" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Announcement" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "ScheduleEntry" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Student" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Grade" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "File" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin full" ON "Group" FOR ALL USING (true) WITH CHECK (true);

-- ===================================================
-- بيانات تجريبية
-- ===================================================

INSERT INTO "Group" ("id", "name") VALUES
  ('grp-01', 'فوج 01 - قسم اللغة العربية وآدابها - سنة 2 ملمح لغة');

INSERT INTO "Student" ("id", "name", "email", "department", "year", "profile", "semester", "groupId") VALUES
  ('stu-01', 'أحمد بن علي', 'ahmed@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-02', 'فاطمة الزهراء', 'fatima@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-03', 'محمد الأمين', 'mohamed@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-04', 'مريم بوزيد', 'meriem@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-05', 'يوسف حدادي', 'youssef@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-06', 'آمنة خليفي', 'amira@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-07', 'عبد الرحمن بلقاسم', 'abdou@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01'),
  ('stu-08', 'نورة مسعودي', 'noura@talib.dz', 'اللغة العربية وآدابها', 2, 'لغة', 1, 'grp-01');

INSERT INTO "Subject" ("id", "name", "code", "department", "year", "semester", "teacherName", "coefficient") VALUES
  ('sub-01', 'النحو والصرف', 'ARB201', 'اللغة العربية وآدابها', 2, 1, 'د. محمد بن عمر', 4),
  ('sub-02', 'الأدب العربي', 'ARB202', 'اللغة العربية وآدابها', 2, 1, 'د. سارة قاسمي', 3),
  ('sub-03', 'البلاغة', 'ARB203', 'اللغة العربية وآدابها', 2, 1, 'أ. خالد حمداني', 3),
  ('sub-04', 'المدخل إلى علم اللسانيات', 'LIN201', 'اللغة العربية وآدابها', 2, 1, 'د. نادية بلحاج', 2),
  ('sub-05', 'فقه اللغة', 'ARB204', 'اللغة العربية وآدابها', 2, 1, 'أ. عبد الله مرابط', 2),
  ('sub-06', 'الحضارة الإسلامية', 'CIV201', 'اللغة العربية وآدابها', 2, 1, 'د. فاطمة زهران', 2);

-- محاضرات (توليد تلقائي)
INSERT INTO "Lecture" ("id", "title", "weekNumber", "content", "subjectId")
SELECT
  gen_random_uuid(),
  'الأسبوع ' || w || ' - ' || s."name",
  w,
  'محتوى محاضرة الأسبوع ' || w || ' في مادة ' || s."name" || '. يغطي هذا الأسبوع المفاهيم الأساسية المتعلقة بالوحدة ' || w || ' من المنهج الدراسي المعتمد.',
  s."id"
FROM "Subject" s
CROSS JOIN generate_series(1, CASE WHEN s."coefficient" >= 3 THEN 8 ELSE 6 END) AS w;

-- واجبات
INSERT INTO "Assignment" ("id", "title", "description", "dueDate", "subjectId") VALUES
  (gen_random_uuid(), 'تمرين على الإعراب', 'واجب في مادة النحو والصرف. يرجى التقديم قبل الموعد النهائي.', now() + INTERVAL '7 days', 'sub-01'),
  (gen_random_uuid(), 'بحث عن شاعر عباسي', 'واجب في مادة الأدب العربي. يرجى التقديم قبل الموعد النهائي.', now() + INTERVAL '14 days', 'sub-02'),
  (gen_random_uuid(), 'تحليل نص بلاغي', 'واجب في مادة البلاغة. يرجى التقديم قبل الموعد النهائي.', now() + INTERVAL '10 days', 'sub-03'),
  (gen_random_uuid(), 'تطبيق على الأصوات اللغوية', 'واجب في مادة اللسانيات. يرجى التقديم قبل الموعد النهائي.', now() + INTERVAL '5 days', 'sub-04'),
  (gen_random_uuid(), 'ملخص فصل المشترك اللفظي', 'واجب في مادة فقه اللغة. يرجى التقديم قبل الموعد النهائي.', now() + INTERVAL '12 days', 'sub-05');

-- امتحانات
INSERT INTO "Exam" ("id", "title", "date", "room", "subjectId") VALUES
  (gen_random_uuid(), 'امتحان نصفي - النحو', '2026-10-15T08:00:00Z', 'قاعة 01', 'sub-01'),
  (gen_random_uuid(), 'امتحان نصفي - الأدب', '2026-10-17T08:00:00Z', 'قاعة 03', 'sub-02'),
  (gen_random_uuid(), 'امتحان نصفي - البلاغة', '2026-10-20T08:00:00Z', 'قاعة 02', 'sub-03'),
  (gen_random_uuid(), 'امتحان نهائي - النحو', '2027-01-10T08:00:00Z', 'قاعة A', 'sub-01'),
  (gen_random_uuid(), 'امتحان نهائي - الأدب', '2027-01-14T08:00:00Z', 'قاعة B', 'sub-02'),
  (gen_random_uuid(), 'امتحان نهائي - البلاغة', '2027-01-18T08:00:00Z', 'قاعة A', 'sub-03');

-- علامات
INSERT INTO "Grade" ("id", "value", "type", "subjectId", "studentId")
SELECT gen_random_uuid(), ROUND((12 + random() * 6)::numeric, 1), 'مستمر', s."id", 'stu-01' FROM "Subject" s;
INSERT INTO "Grade" ("id", "value", "type", "subjectId", "studentId")
SELECT gen_random_uuid(), ROUND((10 + random() * 8)::numeric, 1), 'امتحان', s."id", 'stu-01' FROM "Subject" s;

-- جدول
INSERT INTO "ScheduleEntry" ("id", "day", "startTime", "endTime", "room", "type", "subjectId") VALUES
  (gen_random_uuid(), 'الأحد', '08:00', '10:00', 'قاعة 01', 'محاضرة', 'sub-01'),
  (gen_random_uuid(), 'الأحد', '10:15', '12:15', 'قاعة 03', 'محاضرة', 'sub-02'),
  (gen_random_uuid(), 'الأحد', '13:00', '14:30', 'قاعة 05', 'تطبيقي', 'sub-03'),
  (gen_random_uuid(), 'الاثنين', '08:00', '10:00', 'قاعة 02', 'محاضرة', 'sub-04'),
  (gen_random_uuid(), 'الاثنين', '10:15', '12:15', 'قاعة 04', 'محاضرة', 'sub-05'),
  (gen_random_uuid(), 'الثلاثاء', '08:00', '10:00', 'قاعة 01', 'محاضرة', 'sub-06'),
  (gen_random_uuid(), 'الثلاثاء', '10:15', '12:15', 'قاعة 06', 'تطبيقي', 'sub-01'),
  (gen_random_uuid(), 'الأربعاء', '08:00', '10:00', 'قاعة 05', 'تطبيقي', 'sub-02'),
  (gen_random_uuid(), 'الأربعاء', '10:15', '12:15', 'قاعة 02', 'محاضرة', 'sub-03'),
  (gen_random_uuid(), 'الخميس', '08:00', '10:00', 'قاعة 03', 'أعمال موجهة', 'sub-04'),
  (gen_random_uuid(), 'الخميس', '10:15', '12:15', 'قاعة 04', 'تطبيقي', 'sub-06');

-- إعلانات
INSERT INTO "Announcement" ("id", "title", "content", "pinned") VALUES
  (gen_random_uuid(), 'بداية التسجيل للفصل الثاني', 'يبدأ التسجيل للفصل الدراسي الثاني يوم 15 يناير 2027. يرجى مراجعة المرشد الدراسي.', true),
  (gen_random_uuid(), 'تأجيل امتحان النحو', 'تم تأجيل امتحان مادة النحو والصرف الذي كان مقرراً يوم 15 أكتوبر إلى يوم 18 أكتوبر بسبب ظروف طارئة.', true),
  (gen_random_uuid(), 'ورشة علمية في اللسانيات', 'تستضيف القسم ورشة علمية حول اللسانيات التطبيقية يوم الأربعاء القادم في قاعة المحاضرات الكبرى.', false),
  (gen_random_uuid(), 'مكتبة القسم متاحة', 'مكتبة القسم مفتوحة يومياً من الساعة 8 صباحاً حتى 4 مساءً. يمكنكم الاستفادة من المراجع والكتب المتاحة.', false);
