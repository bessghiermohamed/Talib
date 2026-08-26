'use client'
import { useTalibStore, View } from '@/lib/talib-store'
import { BookOpen, FileText, PenSquare, CalendarDays, FlaskConical, BarChart3, Users, Megaphone } from 'lucide-react'

const gridItems: { view: View; label: string; icon: typeof BookOpen; delay: number }[] = [
  { view: 'courses', label: 'المقررات', icon: BookOpen, delay: 0 },
  { view: 'announcements', label: 'الإعلانات', icon: Megaphone, delay: 0.6 },
  { view: 'assignments', label: 'الواجبات', icon: PenSquare, delay: 1.2 },
  { view: 'schedule', label: 'الجدول', icon: CalendarDays, delay: 0.3 },
  { view: 'exams', label: 'الامتحانات', icon: FlaskConical, delay: 1.5 },
  { view: 'grades', label: 'العلامات', icon: BarChart3, delay: 0.9 },
  { view: 'group', label: 'الفوج', icon: Users, delay: 1.8 },
  { view: 'courses', label: 'المحاضرات', icon: FileText, delay: 0.1 },
]

export function HomeView() {
  const { setView } = useTalibStore()

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6">
      <div className="grid grid-cols-2 gap-3.5">
        {gridItems.map((item, i) => {
          const Icon = item.icon
          return (
            <button
              key={i}
              onClick={() => setView(item.view)}
              className="talib-btn"
              style={{ animationDelay: `${item.delay}s` }}
            >
              <div className="talib-btn-icon">
                <Icon className="w-4 h-4 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />
              </div>
              <span className="text-white text-sm font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </main>
  )
}