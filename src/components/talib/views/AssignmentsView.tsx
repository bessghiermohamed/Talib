'use client'
import { useEffect, useState } from 'react'
import { ClipboardList, Clock, BookOpen } from 'lucide-react'

interface AssignmentItem { id: string; title: string; description: string | null; dueDate: string | null; subject: { name: string; code: string | null } }

export function AssignmentsView() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/assignments')
      .then(r => r.json())
      .then(d => { setAssignments(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton />

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {assignments.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-[var(--muted-foreground)]">
          <ClipboardList className="w-12 h-12 mb-3 opacity-30" />
          <p className="font-bold">لا توجد واجبات حالياً</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {assignments.map((a, i) => {
            const isOverdue = a.dueDate && new Date(a.dueDate) < new Date()
            const isSoon = a.dueDate && !isOverdue && (new Date(a.dueDate).getTime() - Date.now()) < 3 * 86400000
            return (
              <div key={a.id} className="talib-card" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isOverdue ? 'bg-red-500/10' : isSoon ? 'bg-amber-500/10' : 'bg-[var(--talib-primary)]/10'}`}>
                    <ClipboardList className={`w-5 h-5 ${isOverdue ? 'text-red-500' : isSoon ? 'text-amber-500' : 'text-[var(--talib-primary-dark)]'}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-sm text-[var(--foreground)]">{a.title}</h3>
                    <p className="text-xs text-[var(--talib-primary-dark)] font-semibold mt-0.5">{a.subject.name}</p>
                    {a.description && <p className="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">{a.description}</p>}
                    {a.dueDate && (
                      <div className={`flex items-center gap-1.5 text-xs mt-2 font-semibold ${isOverdue ? 'text-red-500' : isSoon ? 'text-amber-500' : 'text-[var(--muted-foreground)]'}`}>
                        <Clock className="w-3 h-3" />
                        {isOverdue ? 'متأخر' : isSoon ? 'قريباً' : ''} · {new Date(a.dueDate).toLocaleDateString('ar-DZ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="flex flex-col gap-3">{[1,2,3,4].map(i => <div key={i} className="h-24 talib-skeleton" />)}</div>
    </main>
  )
}