'use client'
import { useEffect, useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { BookOpen, User, Layers } from 'lucide-react'

interface Subject {
  id: string; name: string; code: string | null; teacherName: string | null; coefficient: number; _count: { lectures: number }
}

export function CoursesView() {
  const { selectSubject } = useTalibStore()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fix: handle network failures AND error-object responses — previously a
    // failed request left the skeleton loading forever, and an error object
    // (not an array) crashed the map() below.
    fetch('/api/subjects')
      .then(r => r.json())
      .then(d => { setSubjects(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton />

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      <div className="flex flex-col gap-3">
        {subjects.map((s, i) => (
          <button
            key={s.id}
            onClick={() => selectSubject(s.id)}
            className="talib-card talib-slide-up text-right"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-[var(--talib-primary-dark)]" />
              </div>
              <div className="flex-1 mr-3">
                <h3 className="font-bold text-[15px] text-[var(--foreground)]">{s.name}</h3>
                {s.code && <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{s.code}</p>}
                <div className="flex items-center gap-3 mt-2 text-xs text-[var(--muted-foreground)]">
                  {s.teacherName && (
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{s.teacherName}</span>
                  )}
                  <span className="flex items-center gap-1"><Layers className="w-3 h-3" />{s._count.lectures} محاضرة</span>
                  <span className="bg-[var(--talib-primary)]/10 text-[var(--talib-primary-dark)] px-2 py-0.5 rounded-full font-bold text-[10px]">
                    معامل {s.coefficient}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="flex flex-col gap-3">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-24 talib-skeleton" />
        ))}
      </div>
    </main>
  )
}