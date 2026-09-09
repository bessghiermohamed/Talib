'use client'
import { useEffect, useState } from 'react'
import { Users, GraduationCap } from 'lucide-react'

interface StudentItem { id: string; name: string; department: string; year: number; profile: string; group: { name: string } | null }

export function GroupView() {
  const [students, setStudents] = useState<StudentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/students')
      .then(r => r.json())
      .then(d => { setStudents(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton />

  const groupName = students[0]?.group?.name

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {groupName && (
        <div className="talib-card mb-4 talib-slide-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-[var(--talib-primary-dark)]" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[var(--foreground)]">{groupName}</h3>
              <p className="text-xs text-[var(--muted-foreground)]">{students.length} طالب</p>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2 talib-slide-up">
        {students.map((s, i) => (
          <div key={s.id} className="talib-card flex items-center gap-3" style={{ animationDelay: `${i * 0.03}s` }}>
            <div className="w-10 h-10 rounded-full bg-[var(--talib-primary)] flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">{s.name.charAt(0)}</span>
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-[var(--foreground)]">{s.name}</p>
              <p className="text-[10px] text-[var(--muted-foreground)]">السنة {s.year} · {s.profile}</p>
            </div>
            <GraduationCap className="w-4 h-4 text-[var(--muted-foreground)]" />
          </div>
        ))}
      </div>
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="h-20 talib-skeleton mb-4" />
      <div className="flex flex-col gap-2">{[1,2,3,4,5].map(i => <div key={i} className="h-14 talib-skeleton" />)}</div>
    </main>
  )
}