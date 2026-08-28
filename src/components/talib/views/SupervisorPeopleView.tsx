'use client'
import { useState, useMemo } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { Search, Users, UserPlus, ChevronDown, ChevronUp, UserX } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface SubSupervisor {
  id: string
  name: string
  username?: string
  scopes: { id: string; label: string }[]
}

interface UnassignedStudent {
  id: string
  name: string
  username?: string
  serialNumber?: string
}

// Demo data
const demoSubSupervisors: SubSupervisor[] = [
  {
    id: 's1', name: 'كريم بلقاسم', username: '@karim',
    scopes: [
      { id: 'sc1', label: 'النحو والصرف — فوج 02' },
      { id: 'sc2', label: 'البلاغة — فوج 01' },
    ],
  },
  {
    id: 's2', name: 'سارة محمدي', username: '@sara',
    scopes: [
      { id: 'sc3', label: 'الأدب العربي — فوج 03' },
    ],
  },
]

const demoUnassigned: UnassignedStudent[] = [
  { id: 'u1', name: 'يوسف بن عمر', username: '@youssef', serialNumber: '2024/01/042' },
  { id: 'u2', name: 'فاطمة الزهراء', username: '@fatima', serialNumber: '2024/01/058' },
  { id: 'u3', name: 'عبد الرحمن', username: '@abdou', serialNumber: '2024/01/071' },
]

type PeopleTab = 'supervisors' | 'unassigned'

export function SupervisorPeopleView() {
  const { selectedScopeId, scopes } = useTalibStore()
  const [activeTab, setActiveTab] = useState<PeopleTab>('supervisors')
  const [search, setSearch] = useState('')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const selectedScope = scopes.find((s) => s.id === selectedScopeId)

  const filteredSupervisors = useMemo(() => {
    if (!search) return demoSubSupervisors
    const q = search.toLowerCase()
    return demoSubSupervisors.filter(
      (s) =>
        s.name.includes(search) ||
        (s.username && s.username.toLowerCase().includes(q))
    )
  }, [search])

  const filteredUnassigned = useMemo(() => {
    if (!search) return demoUnassigned
    const q = search.toLowerCase()
    return demoUnassigned.filter(
      (s) =>
        s.name.includes(search) ||
        (s.username && s.username.toLowerCase().includes(q)) ||
        (s.serialNumber && s.serialNumber.includes(q))
    )
  }, [search])

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* Scope indicator */}
      {selectedScope && (
        <p className="text-xs text-[var(--muted-foreground)] mb-4 talib-slide-up">
          النطاق الحالي: <span className="font-bold text-[var(--foreground)]">{selectedScope.subjectName || selectedScope.department || 'غير محدد'}</span>
        </p>
      )}

      {/* Search */}
      <div className="relative mb-4 talib-slide-up" style={{ animationDelay: '0.05s' }}>
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
        <Input
          placeholder="بحث بالاسم، اسم المستخدم أو الرقم التسلسلي..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 rounded-xl text-sm pr-10 bg-[var(--card)] border-[var(--border)]"
        />
      </div>

      {/* Sub-tabs */}
      <div className="flex rounded-xl overflow-hidden border border-[var(--border)] mb-4 talib-slide-up" style={{ animationDelay: '0.1s' }}>
        <button
          onClick={() => setActiveTab('supervisors')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors duration-200 ${
            activeTab === 'supervisors'
              ? 'bg-[var(--talib-primary)] text-white'
              : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          مشرفون تحتي
        </button>
        <button
          onClick={() => setActiveTab('unassigned')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors duration-200 ${
            activeTab === 'unassigned'
              ? 'bg-[var(--talib-primary)] text-white'
              : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          <UserX className="w-3.5 h-3.5" />
          طلاب بلا فوج
        </button>
      </div>

      {/* Content */}
      {activeTab === 'supervisors' && (
        <div className="flex flex-col gap-3">
          {filteredSupervisors.length === 0 ? (
            <div className="talib-card !cursor-default text-center py-8 talib-slide-up">
              <Users className="w-8 h-8 text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-xs text-[var(--muted-foreground)]">لا يوجد مشرفون تحت إشرافك</p>
            </div>
          ) : (
            filteredSupervisors.map((sup, idx) => {
              const isExpanded = expandedIds.has(sup.id)
              return (
                <div
                  key={sup.id}
                  className="talib-card talib-slide-up"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <button
                    onClick={() => toggleExpand(sup.id)}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[var(--talib-primary)]/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-[var(--talib-primary-dark)]" />
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm text-[var(--foreground)]">{sup.name}</p>
                        <p className="text-[10px] text-[var(--muted-foreground)]">{sup.username} — {sup.scopes.length} نطاق</p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[var(--muted-foreground)]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />
                    )}
                  </button>
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-col gap-2">
                      {sup.scopes.map((scope) => (
                        <div
                          key={scope.id}
                          className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] bg-[var(--muted)] rounded-lg px-3 py-2"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-[var(--talib-primary)] flex-shrink-0" />
                          {scope.label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {activeTab === 'unassigned' && (
        <div className="flex flex-col gap-3">
          {filteredUnassigned.length === 0 ? (
            <div className="talib-card !cursor-default text-center py-8 talib-slide-up">
              <UserX className="w-8 h-8 text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-xs text-[var(--muted-foreground)]">لا يوجد طلاب بلا فوج في هذا النطاق</p>
            </div>
          ) : (
            filteredUnassigned.map((student, idx) => (
              <div
                key={student.id}
                className="talib-card talib-slide-up flex items-center justify-between"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--muted)] flex items-center justify-center">
                    <span className="text-sm font-bold text-[var(--muted-foreground)]">{student.name.charAt(0)}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-[var(--foreground)]">{student.name}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{student.username} — {student.serialNumber}</p>
                  </div>
                </div>
                <button
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold text-[var(--talib-primary-dark)] bg-[var(--talib-primary)]/10 hover:bg-[var(--talib-primary)]/20 transition-colors"
                >
                  <UserPlus className="w-3 h-3" />
                  أضف لهذا الفوج
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  )
}
