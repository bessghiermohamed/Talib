'use client'
import { useEffect, useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { FileDown, BookOpen } from 'lucide-react'

interface LectureFile { id: string; name: string; type: string; url: string; size: number | null }
interface LectureData { id: string; title: string; weekNumber: number; content: string | null; files: LectureFile[]; subject?: { name: string; code: string | null } }

export function LectureDetailView() {
  const { selectedLectureId } = useTalibStore()
  const [lecture, setLecture] = useState<LectureData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!selectedLectureId) return
    fetch(`/api/lectures/${selectedLectureId}`)
      .then(r => r.json())
      .then(d => { setLecture(d && d.id ? d : null); setLoading(false) })
      .catch(() => setLoading(false))
  }, [selectedLectureId])

  if (loading || !lecture) return <LoadingSkeleton />

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* رقم الأسبوع */}
      <div className="flex items-center gap-3 mb-4 talib-slide-up">
        <div className="w-12 h-12 rounded-2xl bg-[var(--talib-primary)] flex items-center justify-center shadow-[var(--talib-shadow)]">
          <span className="text-white font-black text-lg">{lecture.weekNumber}</span>
        </div>
        <div>
          <h2 className="font-black text-base text-[var(--foreground)]">الأسبوع {lecture.weekNumber}</h2>
          {lecture.subject && <p className="text-xs text-[var(--muted-foreground)]">{lecture.subject.name}</p>}
        </div>
      </div>

      {/* عنوان المحاضرة */}
      <div className="talib-card mb-4 talib-slide-up">
        <h3 className="font-bold text-[15px] text-[var(--foreground)] mb-1">{lecture.title}</h3>
      </div>

      {/* محتوى المحاضرة */}
      {lecture.content && (
        <div className="talib-card mb-4 talib-slide-up">
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{lecture.content}</p>
        </div>
      )}

      {/* الملفات */}
      {lecture.files.length > 0 && (
        <div className="talib-slide-up">
          <h4 className="font-bold text-sm text-[var(--foreground)] mb-2.5 flex items-center gap-2">
            <FileDown className="w-4 h-4 text-[var(--talib-primary-dark)]" />
            الملفات ({lecture.files.length})
          </h4>
          <div className="flex flex-col gap-2">
            {lecture.files.map((f) => (
              <div key={f.id} className="talib-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center">
                    <FileDown className="w-4 h-4 text-[var(--talib-primary-dark)]" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--foreground)]">{f.name}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{f.type.toUpperCase()}{f.size ? ` · ${(f.size / 1024).toFixed(0)} KB` : ''}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {lecture.files.length === 0 && (
        <div className="talib-card talib-slide-up">
          <div className="flex flex-col items-center py-6 text-[var(--muted-foreground)]">
            <BookOpen className="w-10 h-10 mb-2 opacity-30" />
            <p className="font-semibold text-sm">لا توجد ملفات مرفقة</p>
          </div>
        </div>
      )}
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="h-16 talib-skeleton mb-4" />
      <div className="h-14 talib-skeleton mb-4" />
      <div className="h-24 talib-skeleton" />
    </main>
  )
}