'use client'
import { useEffect, useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { BookOpen, User, Clock, FileText, FlaskConical, ClipboardList, ChevronLeft } from 'lucide-react'

interface Lecture { id: string; title: string; weekNumber: number }
interface Assignment { id: string; title: string; dueDate: string | null }
interface Exam { id: string; title: string; date: string; room: string | null }

interface SubjectDetail {
  id: string; name: string; code: string | null; teacherName: string | null; coefficient: number; description: string | null
  lectures: Lecture[]; assignments: Assignment[]; exams: Exam[]
}

export function CourseDetailView() {
  const { selectedSubjectId, selectLecture } = useTalibStore()
  const [subject, setSubject] = useState<SubjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'lectures' | 'assignments' | 'exams'>('lectures')

  useEffect(() => {
    if (!selectedSubjectId) return
    fetch(`/api/subjects/${selectedSubjectId}`)
      .then(r => r.json())
      .then(d => { setSubject(d && d.id ? d : null); setLoading(false) })
      .catch(() => setLoading(false))
  }, [selectedSubjectId])

  if (loading || !subject) return <LoadingSkeleton />

  const tabs = [
    { key: 'lectures' as const, label: 'المحاضرات', icon: FileText, count: subject.lectures.length },
    { key: 'assignments' as const, label: 'الواجبات', icon: ClipboardList, count: subject.assignments.length },
    { key: 'exams' as const, label: 'الامتحانات', icon: FlaskConical, count: subject.exams.length },
  ]

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* معلومات المادة */}
      <div className="talib-card mb-4 talib-slide-up">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--talib-primary)]/10 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-[var(--talib-primary-dark)]" />
          </div>
          <div>
            <h2 className="font-black text-lg text-[var(--foreground)]">{subject.name}</h2>
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] mt-0.5">
              {subject.code && <span>{subject.code}</span>}
              <span>·</span>
              <span>معامل {subject.coefficient}</span>
            </div>
          </div>
        </div>
        {subject.teacherName && (
          <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
            <User className="w-4 h-4" />
            <span>د. {subject.teacherName}</span>
          </div>
        )}
      </div>

      {/* التبويبات */}
      <div className="flex gap-2 mb-4">
        {tabs.map(t => {
          const Icon = t.icon
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 ${
                tab === t.key
                  ? 'bg-[var(--talib-primary)] text-white shadow-[var(--talib-shadow)]'
                  : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${tab === t.key ? 'bg-white/20' : 'bg-[var(--border)]'}`}>
                {t.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* المحتوى */}
      {tab === 'lectures' && (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {subject.lectures.map((l, i) => (
            <button
              key={l.id}
              onClick={() => selectLecture(l.id)}
              className="talib-card flex items-center justify-between"
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-black text-[var(--talib-primary-dark)]">{l.weekNumber}</span>
                </div>
                <span className="font-semibold text-sm text-[var(--foreground)] text-right">{l.title}</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-[var(--muted-foreground)]" />
            </button>
          ))}
        </div>
      )}

      {tab === 'assignments' && (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {subject.assignments.length === 0 ? (
            <EmptyState message="لا توجد واجبات حالياً" />
          ) : (
            subject.assignments.map((a, i) => (
              <div key={a.id} className="talib-card" style={{ animationDelay: `${i * 0.03}s` }}>
                <div className="flex items-center gap-3 mb-1.5">
                  <ClipboardList className="w-4 h-4 text-[var(--talib-primary-dark)]" />
                  <span className="font-bold text-sm text-[var(--foreground)]">{a.title}</span>
                </div>
                {a.dueDate && (
                  <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] mr-7">
                    <Clock className="w-3 h-3" />
                    {new Date(a.dueDate).toLocaleDateString('ar-DZ')}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'exams' && (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {subject.exams.length === 0 ? (
            <EmptyState message="لا توجد امتحانات مسجلة" />
          ) : (
            subject.exams.map((e, i) => (
              <div key={e.id} className="talib-card" style={{ animationDelay: `${i * 0.03}s` }}>
                <div className="flex items-center gap-3 mb-1.5">
                  <FlaskConical className="w-4 h-4 text-[var(--talib-primary-dark)]" />
                  <span className="font-bold text-sm text-[var(--foreground)]">{e.title}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)] mr-7">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(e.date).toLocaleDateString('ar-DZ')}</span>
                  {e.room && <span>· {e.room}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-10 text-[var(--muted-foreground)]">
      <p className="font-semibold">{message}</p>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="h-28 talib-skeleton mb-4" />
      <div className="flex gap-2 mb-4">
        <div className="flex-1 h-10 talib-skeleton" />
        <div className="flex-1 h-10 talib-skeleton" />
        <div className="flex-1 h-10 talib-skeleton" />
      </div>
      <div className="flex flex-col gap-2.5">
        {[1,2,3].map(i => <div key={i} className="h-16 talib-skeleton" />)}
      </div>
    </main>
  )
}