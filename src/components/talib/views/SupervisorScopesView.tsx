'use client'
import { useEffect } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { FileText, Users, AlertTriangle } from 'lucide-react'

type Tab = 'supervisor_content' | 'supervisor_people' | 'supervisor_reports'

const tabs: { key: Tab; label: string; icon: typeof FileText }[] = [
  { key: 'supervisor_content', label: 'نشر محتوى', icon: FileText },
  { key: 'supervisor_people', label: 'الأشخاص', icon: Users },
  { key: 'supervisor_reports', label: 'التبليغات', icon: AlertTriangle },
]

export function SupervisorScopesView() {
  const { scopes, selectedScopeId, setSelectedScopeId, setView, currentView } = useTalibStore()

  // Auto-select if only one scope
  useEffect(() => {
    if (scopes.length === 1 && !selectedScopeId) {
      setSelectedScopeId(scopes[0].id)
    }
  }, [scopes, selectedScopeId, setSelectedScopeId])

  const scopeLabel = (s: typeof scopes[0]) => {
    const parts: string[] = []
    if (s.subjectName) parts.push(s.subjectName)
    if (s.groupName) parts.push(s.groupName)
    if (s.department) parts.push(s.department)
    if (s.year) parts.push(`السنة ${s.year}`)
    if (s.semester) parts.push(`الفصل ${s.semester}`)
    return parts.join(' — ') || s.scopeType
  }

  const scopeTypeLabel = (t: string) => {
    const map: Record<string, string> = {
      department: 'قسم',
      year: 'سنة',
      semester: 'فصل',
      group: 'فوج',
      subject: 'مادة',
    }
    return map[t] || t
  }

  const activeTab = tabs.find((t) => t.key === currentView)?.key || 'supervisor_content'

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* Title */}
      <div className="mb-4 talib-slide-up">
        <h2 className="text-lg font-black text-[var(--foreground)]">نطاقاتي</h2>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">اختر نطاق الإشراف للعمل فيه</p>
      </div>

      {/* Scope Chips */}
      {scopes.length === 0 ? (
        <div className="talib-card !cursor-default mb-5 talib-slide-up text-center py-8" style={{ animationDelay: '0.05s' }}>
          <div className="w-14 h-14 rounded-2xl bg-[var(--muted)] flex items-center justify-center mx-auto mb-3">
            <AlertTriangle className="w-7 h-7 text-[var(--muted-foreground)]" />
          </div>
          <p className="font-bold text-sm text-[var(--foreground)]">لم يتم تعيين نطاق إشراف بعد</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">تواصل مع المسؤول لتعيين نطاق إشراف</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 mb-5 talib-slide-up" style={{ animationDelay: '0.05s' }}>
          {scopes.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedScopeId(s.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 border ${
                selectedScopeId === s.id
                  ? 'bg-[var(--talib-primary)] text-white border-[var(--talib-primary)] shadow-md'
                  : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--talib-primary)]/40'
              }`}
            >
              <span className="opacity-60 text-[10px]">{scopeTypeLabel(s.scopeType)}</span>
              <span>{scopeLabel(s)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="talib-card !cursor-default !hover:transform-none talib-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex border-b border-[var(--border)] mb-4 -mx-4 px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setView(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-3 text-xs font-bold border-b-2 transition-colors duration-200 -mb-px ${
                  isActive
                    ? 'border-[var(--talib-primary)] text-[var(--talib-primary-dark)]'
                    : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Inline content area — actual view is rendered by page.tsx */}
        {!selectedScopeId && scopes.length > 0 && (
          <div className="text-center py-6">
            <p className="text-xs text-[var(--muted-foreground)]">اختر نطاق إشراف أعلاه للبدء</p>
          </div>
        )}
      </div>
    </main>
  )
}
