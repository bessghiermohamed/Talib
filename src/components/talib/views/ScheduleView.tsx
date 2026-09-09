'use client'
import { useEffect, useState } from 'react'
import { Clock, MapPin } from 'lucide-react'

interface ScheduleItem { id: string; day: string; startTime: string; endTime: string; room: string | null; type: string; subject: { name: string; code: string | null } }

const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس']
const typeColors: Record<string, string> = { 'محاضرة': 'bg-blue-500/10 text-blue-600 dark:text-blue-400', 'تطبيقي': 'bg-green-500/10 text-green-600 dark:text-green-400', 'أعمال موجهة': 'bg-amber-500/10 text-amber-600 dark:text-amber-400' }

export function ScheduleView() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeDay, setActiveDay] = useState(0)

  useEffect(() => {
    fetch('/api/schedule')
      .then(r => r.json())
      .then(d => { setSchedule(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const dayEntries = schedule.filter(s => s.day === days[activeDay])

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* أيام الأسبوع */}
      <div className="flex gap-2 mb-4 overflow-x-auto talib-scroll pb-1">
        {days.map((day, i) => (
          <button
            key={day}
            onClick={() => setActiveDay(i)}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              activeDay === i
                ? 'bg-[var(--talib-primary)] text-white shadow-[var(--talib-shadow)]'
                : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">{[1,2,3].map(i => <div key={i} className="h-20 talib-skeleton" />)}</div>
      ) : dayEntries.length === 0 ? (
        <div className="text-center py-10 text-[var(--muted-foreground)]"><p className="font-semibold">لا توجد حصص في هذا اليوم</p></div>
      ) : (
        <div className="flex flex-col gap-2.5 talib-slide-up">
          {dayEntries.map((entry, i) => (
            <div key={entry.id} className="talib-card" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between">
                <div className="text-left">
                  <p className="font-bold text-[15px] text-[var(--foreground)]">{entry.subject.name}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${typeColors[entry.type] || 'bg-gray-500/10 text-gray-500'}`}>{entry.type}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 text-xs text-[var(--muted-foreground)]">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{entry.startTime} - {entry.endTime}</span>
                  {entry.room && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{entry.room}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}