'use client'
import { useEffect, useState } from 'react'
import { Megaphone, Pin } from 'lucide-react'

interface AnnouncementItem { id: string; title: string; content: string; pinned: boolean; createdAt: string }

export function AnnouncementsView() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/announcements')
      .then(r => r.json())
      .then(d => { setAnnouncements(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton />

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {announcements.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-[var(--muted-foreground)]">
          <Megaphone className="w-12 h-12 mb-3 opacity-30" />
          <p className="font-bold">لا توجد إعلانات</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {announcements.map((a, i) => (
            <div key={a.id} className="talib-card" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${a.pinned ? 'bg-amber-500/10' : 'bg-[var(--talib-primary)]/10'}`}>
                  {a.pinned ? <Pin className="w-5 h-5 text-amber-500" /> : <Megaphone className="w-5 h-5 text-[var(--talib-primary-dark)]" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[var(--foreground)]">{a.title}</h3>
                    {a.pinned && <span className="px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[9px] font-bold">مثبت</span>}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">{a.content}</p>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-2 opacity-60">
                    {new Date(a.createdAt).toLocaleDateString('ar-DZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

function LoadingSkeleton() {
  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="flex flex-col gap-3">{[1,2,3].map(i => <div key={i} className="h-28 talib-skeleton" />)}</div>
    </main>
  )
}