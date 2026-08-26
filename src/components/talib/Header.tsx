'use client'
import { useTalibStore, View } from '@/lib/talib-store'
import { ArrowRight } from 'lucide-react'

const viewTitles: Record<View, string> = {
  home: 'طالب | Talib',
  courses: 'المقررات',
  'course-detail': 'تفاصيل المقياس',
  'lecture-detail': 'المحاضرة',
  assignments: 'الواجبات',
  schedule: 'الجدول',
  exams: 'الامتحانات',
  grades: 'العلامات',
  group: 'الفوج',
  announcements: 'الإعلانات',
  profile: 'حسابي',
  admin: 'لوحة التحكم',
  'admin-subjects': 'إدارة المواد',
  'admin-lectures': 'إدارة المحاضرات',
  'admin-announcements': 'إدارة الإعلانات',
  'admin-schedule': 'إدارة الجدول',
  'admin-exams': 'إدارة الامتحانات',
  'admin-assignments': 'إدارة الواجبات',
}

export function Header() {
  const { currentView, isDarkMode, toggleDarkMode, paintRunning, setPaintRunning, goBack, isAdmin } = useTalibStore()

  const handleToggle = () => {
    if (paintRunning) return
    setPaintRunning(true)
    const paint = document.getElementById('talib-paint')
    if (paint) {
      paint.classList.remove('run')
      void paint.offsetWidth
      paint.classList.add('run')
    }
    setTimeout(() => toggleDarkMode(), 400)
    setTimeout(() => {
      if (paint) paint.classList.remove('run')
      setPaintRunning(false)
    }, 900)
  }

  const showBack = currentView !== 'home' && !isAdmin
  const adminShowBack = isAdmin && currentView !== 'admin'

  return (
    <header className="sticky top-0 z-10 px-5 py-3.5 flex justify-between items-center bg-[var(--card)] border-b border-[var(--border)]">
      <div className="flex items-center gap-3">
        {(showBack || adminShowBack) && (
          <button
            onClick={goBack}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--talib-primary-dark)] hover:bg-[var(--muted)] transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-[var(--talib-primary-dark)] text-xl font-black leading-tight">
            {isAdmin ? 'لوحة التحكم' : viewTitles[currentView]}
          </h1>
          {currentView === 'home' && !isAdmin && (
            <p className="text-[var(--muted-foreground)] text-xs font-semibold">رفيقك الأكاديمي</p>
          )}
        </div>
      </div>
      <button
        onClick={handleToggle}
        className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--talib-primary-dark)] hover:bg-[var(--muted)] transition-all duration-300 active:scale-90"
        aria-label="تغيير الوضع"
      >
        {isDarkMode ? (
          <svg className="w-[22px] h-[22px]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/><circle cx="12" cy="12" r="4" fill="currentColor"/></svg>
        ) : (
          <svg className="w-[22px] h-[22px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
        )}
      </button>
    </header>
  )
}