'use client'
import { useEffect, useState } from 'react'
import { TrendingUp, Award } from 'lucide-react'
import { useTalibStore } from '@/lib/talib-store'

interface GradeItem { id: string; value: number; type: string; max: number; subject: { name: string; code: string | null; coefficient: number } }

export function GradesView() {
  const currentUser = useTalibStore((s) => s.currentUser)
  const [grades, setGrades] = useState<GradeItem[]>([])
  const [student, setStudent] = useState<{ name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fix: grades are now requested for the LOGGED-IN student instead of
    // the hard-coded demo student (ahmed@talib.dz) that the API used to
    // return for everyone.
    const email = currentUser?.email
    const url = email ? `/api/grades?email=${encodeURIComponent(email)}` : '/api/grades'
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setGrades(d.grades || [])
        setStudent(d.student || null)
        setLoading(false)
      })
      .catch(() => {
        setError('تعذر تحميل العلامات. تحقق من الاتصال ثم أعد المحاولة.')
        setLoading(false)
      })
  }, [currentUser?.email])

  // Fix: the academic average (المعدل) is now weighted by each subject's
  // coefficient, as used in Algerian universities — previously a flat mean
  // of raw values, which understated high-coefficient subjects.
  const totalCoef = grades.reduce((s, g) => s + (g.subject?.coefficient || 1), 0)
  const avg =
    grades.length > 0 && totalCoef > 0
      ? grades.reduce((s, g) => s + g.value * (g.subject?.coefficient || 1), 0) / totalCoef
      : 0
  const maxGrade = grades.length > 0 ? Math.max(...grades.map((g) => g.value)) : 0

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {loading ? <LoadingSkeleton /> : error ? (
        <div className="talib-card text-center py-8">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      ) : (
        <>
          {/* المعدل */}
          <div className="talib-card mb-4 talib-slide-up bg-gradient-to-l from-[var(--talib-primary)] to-[var(--talib-primary-dark)] !bg-none border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-xs font-semibold">المعدل العام</p>
                <p className="text-4xl font-black mt-1">{avg.toFixed(2)}</p>
                <p className="text-white/60 text-xs mt-1">
                  {student?.name ? `${student.name} — ` : ''}
                  من {grades.length > 0 ? grades[0].max : 20} (معامل المرجح)
                </p>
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

          {/* لا توجد علامات */}
          {grades.length === 0 && (
            <div className="talib-card talib-slide-up text-center py-8">
              <p className="font-bold text-sm text-[var(--foreground)]">لا توجد علامات مسجلة بعد</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">ستظهر علاماتك هنا بمجرد تسجيلها</p>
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
