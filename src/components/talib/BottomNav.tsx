'use client'
import { useTalibStore, View } from '@/lib/talib-store'
import { Home, BookOpen, CalendarDays, User } from 'lucide-react'

const navItems: { view: View; label: string; icon: typeof Home }[] = [
  { view: 'home', label: 'الرئيسية', icon: Home },
  { view: 'courses', label: 'المقررات', icon: BookOpen },
  { view: 'schedule', label: 'الجدول', icon: CalendarDays },
  { view: 'profile', label: 'حسابي', icon: User },
]

export function BottomNav() {
  const { currentView, setView } = useTalibStore()

  return (
    <nav className="fixed left-2.5 right-2.5 bottom-2.5 h-[70px] px-2 rounded-[20px] bg-[var(--card)] flex items-center justify-around shadow-[0_10px_30px_rgba(0,0,0,0.15)] z-10">
      {navItems.map((item) => {
        const active = currentView === item.view || 
          (item.view === 'courses' && ['course-detail', 'lecture-detail'].includes(currentView))
        const Icon = item.icon
        return (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-bold transition-colors duration-200 ${active ? 'text-[var(--talib-primary-dark)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}