'use client'
import { useEffect, useState } from 'react'
import { TrendingUp, Award } from 'lucide-react'

interface GradeItem { id: string; value: number; type: string; max: number; subject: { name: string; code: string | null; coefficient: number } }

export function GradesView() {
  const [grades, setGrades] = useState<GradeItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/grades').then(r => r.json()).then(d => { setGrades(d.grades || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const avg = grades.length > 0 ? grades.reduce((s, g) => s + g.value, 0) / grades.length : 0
  const maxGrade = grades.length > 0 ? Math.max(...grades.map(g => g.value)) : 0

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {loading ? <LoadingSkeleton /> : (
        <>
          {/* المعدل */}
          <div className="talib-card mb-4 talib-slide-up bg-gradient-to-l from-[var(--talib-primary)] to-[var(--talib-primary-dark)] !bg-none border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-xs font-semibold">المعدل العام</p>
                <p className="text-4xl font-black mt-1">{avg.toFixed(2)}</p>
                <p className="text-white/60 text-xs mt-1">من {grades.length > 0 ? grades[0].max : 20}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* أعلى علامة */}
          {grades.length > 0 && (
            <div className="flex items-center gap-2 mb-4 px-1 talib-slide-up">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-[var(--muted-foreground)] font-semibold">
                أعلى علامة: <span className="text-amber-500 font-black">{maxGrade.toFixed(2)}</span>
              </span>
            </div>
          )}

          {/* جدول العلامات */}
          <div className="flex flex-col gap-2.5 talib-slide-up">
            {grades.map((g, i) => {
              const pct = (g.value / g.max) * 100
              const color = pct >= 14 ? 'text-green-500' : pct >= 10 ? 'text-amber-500' : 'text-red-500'
              const bg = pct >= 14 ? 'bg-green-500' : pct >= 10 ? 'bg-amber-500' : 'bg-red-500'
              return (
                <div key={g.id} className="talib-card" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-sm text-[var(--foreground)]">{g.subject.name}</h3>
                      <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">{g.type} · معامل {g.subject.coefficient}</p>
                    </div>
                    <span className={`text-xl font-black ${color}`}>{g.value.toFixed(1)}</span>
                  </div>
                  <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                    <div className={`h-full ${bg} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="h-28 talib-skeleton mb-4" />
      <div className="flex flex-col gap-3">{[1,2,3,4].map(i => <div key={i} className="h-20 talib-skeleton" />)}</div>
    </main>
  )
}