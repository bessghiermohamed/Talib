'use client'
import { useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { AlertTriangle, CheckCircle, Trash2, User, Tag, Clock } from 'lucide-react'

interface Report {
  id: string
  studentName: string
  studentUsername?: string
  type: string
  description: string
  createdAt: string
  resolved: boolean
}

const reportTypeLabels: Record<string, { label: string; color: string }> = {
  bug: { label: 'خطأ تقني', color: 'text-red-500 bg-red-500/10' },
  content: { label: 'مشكل في المحتوى', color: 'text-orange-500 bg-orange-500/10' },
  schedule: { label: 'مشكل في الجدول', color: 'text-blue-500 bg-blue-500/10' },
  other: { label: 'أخرى', color: 'text-[var(--muted-foreground)] bg-[var(--muted)]' },
}

// Demo data
const initialReports: Report[] = [
  {
    id: 'r1',
    studentName: 'يوسف بن عمر',
    studentUsername: '@youssef',
    type: 'bug',
    description: 'الرابط في المحاضرة الثالثة لا يعمل، يظهر خطأ 404 عند النقر عليه',
    createdAt: '2025-01-15',
    resolved: false,
  },
  {
    id: 'r2',
    studentName: 'فاطمة الزهراء',
    studentUsername: '@fatima',
    type: 'content',
    description: 'هناك خطأ إملائي في الشرح الرابع، كلمة "استعمال" مكتوبة "استعمالع"',
    createdAt: '2025-01-14',
    resolved: false,
  },
  {
    id: 'r3',
    studentName: 'عبد الرحمن',
    studentUsername: '@abdou',
    type: 'schedule',
    description: 'حصة يوم الخميس مكتوبة في الجدول مرتين بساعات مختلفة',
    createdAt: '2025-01-13',
    resolved: true,
  },
  {
    id: 'r4',
    studentName: 'مريم بن أحمد',
    studentUsername: '@meryem',
    type: 'other',
    description: 'أقترح إضافة ملخص في نهاية كل محاضرة',
    createdAt: '2025-01-12',
    resolved: false,
  },
]

export function SupervisorReportsView() {
  const { selectedScopeId, scopes } = useTalibStore()
  const [reports, setReports] = useState<Report[]>(initialReports)

  const selectedScope = scopes.find((s) => s.id === selectedScopeId)
  const unresolvedCount = reports.filter((r) => !r.resolved).length

  const handleResolve = (id: string) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, resolved: true } : r)))
  }

  const handleDelete = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* Header stats */}
      <div className="flex items-center justify-between mb-4 talib-slide-up">
        <div>
          <h2 className="text-sm font-black text-[var(--foreground)]">التبليغات الواردة</h2>
          {selectedScope && (
            <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
              {selectedScope.subjectName || selectedScope.department || 'غير محدد'}
            </p>
          )}
        </div>
        {unresolvedCount > 0 && (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-destructive/10 text-destructive">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
            {unresolvedCount} غير محلول
          </span>
        )}
      </div>

      {/* Reports list */}
      <div className="flex flex-col gap-3">
        {reports.length === 0 ? (
          <div className="talib-card !cursor-default text-center py-10 talib-slide-up">
            <div className="w-14 h-14 rounded-2xl bg-[var(--muted)] flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-7 h-7 text-green-500" />
            </div>
            <p className="font-bold text-sm text-[var(--foreground)]">لا توجد تبليغات</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">جميع التبليغات تم حلها أو حذفها</p>
          </div>
        ) : (
          reports.map((report, idx) => {
            const typeInfo = reportTypeLabels[report.type] || reportTypeLabels.other
            return (
              <div
                key={report.id}
                className={`talib-card talib-slide-up ${report.resolved ? 'opacity-60 !hover:transform-none' : ''}`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[var(--muted)] flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-[var(--muted-foreground)]">{report.studentName.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--foreground)]">{report.studentName}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{report.studentUsername}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${typeInfo.color}`}>
                      <Tag className="w-2.5 h-2.5" />
                      {typeInfo.label}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed mb-3">{report.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
                    <Clock className="w-3 h-3" />
                    {report.createdAt}
                  </div>

                  {!report.resolved && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleResolve(report.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold text-green-600 bg-green-500/10 hover:bg-green-500/20 transition-colors"
                      >
                        <CheckCircle className="w-3 h-3" />
                        تم الحل
                      </button>
                      <button
                        onClick={() => handleDelete(report.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold text-destructive bg-destructive/10 hover:bg-destructive/20 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        حذف
                      </button>
                    </div>
                  )}

                  {report.resolved && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-green-600">
                      <CheckCircle className="w-3 h-3" />
                      تم الحل
                    </span>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </main>
  )
}
