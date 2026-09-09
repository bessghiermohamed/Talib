'use client'
import { useEffect, useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { BookOpen, FileText, CalendarDays, FlaskConical, BarChart3, Megaphone, ClipboardList, Users, ArrowLeft, RefreshCw } from 'lucide-react'

interface Stats { subjects: number; lectures: number; assignments: number; exams: number; announcements: number; students: number }

const adminSections = [
  { view: 'admin-subjects' as const, label: 'إدارة المواد', desc: 'إضافة وتعديل وحذف المواد الدراسية', icon: BookOpen, color: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  { view: 'admin-lectures' as const, label: 'إدارة المحاضرات', desc: 'إضافة محاضرات ورفع الملفات', icon: FileText, color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { view: 'admin-schedule' as const, label: 'إدارة الجدول', desc: 'تنظيم الحصص والأوقات', icon: CalendarDays, color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
  { view: 'admin-assignments' as const, label: 'إدارة الواجبات', desc: 'إنشاء وتعديل الواجبات', icon: ClipboardList, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { view: 'admin-exams' as const, label: 'إدارة الامتحانات', desc: 'جدولة الامتحانات والقاعات', icon: FlaskConical, color: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  { view: 'admin-announcements' as const, label: 'إدارة الإعلانات', desc: 'نشر وتعديل الإعلانات', icon: Megaphone, color: 'bg-pink-500/10 text-pink-600 dark:text-pink-400' },
]

export function AdminDashboard() {
  const { setView, isAdmin, setAdmin } = useTalibStore()
  const [stats, setStats] = useState<Stats | null>(null)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/subjects').then(r => r.json()),
      fetch('/api/students').then(r => r.json()),
      fetch('/api/announcements').then(r => r.json()),
      fetch('/api/assignments').then(r => r.json()),
      fetch('/api/exams').then(r => r.json()),
    ]).then(([subjects, students, announcements, assignments, exams]) => {
      const subjectList = Array.isArray(subjects) ? subjects : []
      // Fix: works with the normalized _count.lectures shape returned by
      // /api/subjects (previously the Supabase migration left this reading
      // a Prisma-only field, so the lecture count was always 0).
      const lectures = subjectList.reduce((sum: number, s: { _count?: { lectures: number } }) => sum + (s._count?.lectures || 0), 0)
      setStats({ subjects: subjectList.length, lectures, assignments: Array.isArray(assignments) ? assignments.length : 0, exams: Array.isArray(exams) ? exams.length : 0, announcements: Array.isArray(announcements) ? announcements.length : 0, students: Array.isArray(students) ? students.length : 0 })
    }).catch(() => {
      // Offline / DB unreachable — show zeros instead of an eternal spinner
      setStats({ subjects: 0, lectures: 0, assignments: 0, exams: 0, announcements: 0, students: 0 })
    })
  }, [])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await fetch('/api/seed', { method: 'POST' })
      window.location.reload()
    } catch { setSeeding(false) }
  }

  const statCards = stats ? [
    { label: 'المواد', value: stats.subjects, icon: BookOpen },
    { label: 'المحاضرات', value: stats.lectures, icon: FileText },
    { label: 'الطلاب', value: stats.students, icon: Users },
    { label: 'الإعلانات', value: stats.announcements, icon: Megaphone },
  ] : []

  return (
    <main className="max-w-[500px] mx-auto px-4 pt-5 pb-6">
      {/* رجوع للتطبيق */}
      <button
        onClick={() => setAdmin(false)}
        className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-4 font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        العودة لتطبيق الطالب
      </button>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-2 gap-2.5 mb-6">
        {statCards.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="talib-card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-[var(--talib-primary-dark)]" />
              </div>
              <div>
                <p className="text-xl font-black text-[var(--foreground)]">{s.value}</p>
                <p className="text-[10px] text-[var(--muted-foreground)] font-semibold">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* أقسام الإدارة */}
      <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3">الإدارة</h3>
      <div className="flex flex-col gap-2.5 mb-6">
        {adminSections.map((section) => {
          const Icon = section.icon
          return (
            <button
              key={section.view}
              onClick={() => setView(section.view)}
              className="talib-card flex items-center gap-3 text-right"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${section.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm text-[var(--foreground)]">{section.label}</p>
                <p className="text-[10px] text-[var(--muted-foreground)]">{section.desc}</p>
              </div>
              <ArrowLeft className="w-4 h-4 text-[var(--muted-foreground)]" />
            </button>
          )
        })}
      </div>

      {/* أدوات */}
      <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3">أدوات</h3>
      <div className="flex gap-2.5">
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="flex-1 talib-card flex items-center justify-center gap-2 !cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-green-500 ${seeding ? 'animate-spin' : ''}`} />
          <span className="text-sm font-bold text-green-500">إعادة تعبئة البيانات</span>
        </button>
      </div>
    </main>
  )
}