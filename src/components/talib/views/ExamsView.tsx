'use client'
import { useEffect, useState } from 'react'
import { FlaskConical, CalendarDays, MapPin } from 'lucide-react'

interface ExamItem { id: string; title: string; date: string; room: string | null; subject: { name: string; code: string | null } }

export function ExamsView() {
  const [exams, setExams] = useState<ExamItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/exams')
      .then(r => r.json())
      .then(d => { setExams(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const now = Date.now()
  const upcoming = exams.filter(e => new Date(e.date).getTime() > now)
  const past = exams.filter(e => new Date(e.date).getTime() <= now)

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {loading ? <LoadingSkeleton /> : (
        <>
          {upcoming.length > 0 && (
            <>
              <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />القادمة ({upcoming.length})
              </h3>
              <div className="flex flex-col gap-2.5 mb-6 talib-slide-up">
                {upcoming.map((e, i) => <ExamCard key={e.id} exam={e} index={i} upcoming />)}
              </div>
            </>
          )}
          {past.length > 0 && (
            <>
              <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-400" />السابقة ({past.length})
              </h3>
              <div className="flex flex-col gap-2.5 talib-slide-up">
                {past.map((e, i) => <ExamCard key={e.id} exam={e} index={i} upcoming={false} />)}
              </div>
            </>
          )}
          {exams.length === 0 && (
            <div className="flex flex-col items-center py-16 text-[var(--muted-foreground)]">
              <FlaskConical className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-bold">لا توجد امتحانات مسجلة</p>
            </div>
          )}
        </>
      )}
    </main>
  )
}

function ExamCard({ exam, index, upcoming }: { exam: ExamItem; index: number; upcoming: boolean }) {
  const date = new Date(exam.date)
  return (
    <div className={`talib-card ${!upcoming ? 'opacity-60' : ''}`} style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 text-white font-black ${upcoming ? 'bg-[var(--talib-primary)]' : 'bg-[var(--muted-foreground)]'}`}>
            <span className="text-[10px] leading-none">{date.toLocaleDateString('ar-DZ', { month: 'short' })}</span>
            <span className="text-sm leading-none mt-0.5">{date.getDate()}</span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-[var(--foreground)]">{exam.title}</h3>
            <p className="text-xs text-[var(--talib-primary-dark)] font-semibold mt-0.5">{exam.subject.name}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{date.toLocaleDateString('ar-DZ')}</span>
          {exam.room && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{exam.room}</span>}
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="flex flex-col gap-3">{[1,2,3].map(i => <div key={i} className="h-20 talib-skeleton" />)}</div>
    </main>
  )
}