'use client'
import { useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { Plus, BookOpen, Megaphone, CalendarCheck, ClipboardList, Pencil, Trash2, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ContentItem {
  id: string
  type: 'lecture' | 'announcement' | 'schedule' | 'exam'
  title: string
  description: string
  createdAt: string
}

const contentTypes: { key: ContentItem['type']; label: string; icon: typeof BookOpen; color: string }[] = [
  { key: 'lecture', label: 'محاضرة', icon: BookOpen, color: 'text-blue-500 bg-blue-500/10' },
  { key: 'announcement', label: 'إعلان', icon: Megaphone, color: 'text-green-500 bg-green-500/10' },
  { key: 'schedule', label: 'حصة جدول', icon: CalendarCheck, color: 'text-orange-500 bg-orange-500/10' },
  { key: 'exam', label: 'اختبار', icon: ClipboardList, color: 'text-red-500 bg-red-500/10' },
]

// Placeholder data for demo
const demoContent: ContentItem[] = [
  { id: '1', type: 'lecture', title: 'مقدمة في النحو', description: 'الدرس الأول: أقسام الكلام', createdAt: '2025-01-15' },
  { id: '2', type: 'announcement', title: 'تأجيل المحاضرة', description: 'تأجيل محاضرة يوم الثلاثاء بسبب اجتماع قسمي', createdAt: '2025-01-14' },
  { id: '3', type: 'exam', title: 'امتحان نصفي', description: 'الامتحان النصفي في مادة النحو والصرف', createdAt: '2025-01-13' },
]

export function SupervisorContentView() {
  const { selectedScopeId, scopes } = useTalibStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<ContentItem['type'] | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [items, setItems] = useState<ContentItem[]>(demoContent)
  const [submitting, setSubmitting] = useState(false)

  const selectedScope = scopes.find((s) => s.id === selectedScopeId)

  const openCreateDialog = (type: ContentItem['type']) => {
    setSelectedType(type)
    setTitle('')
    setDescription('')
    setDialogOpen(true)
  }

  const handleCreate = async () => {
    if (!title.trim() || !selectedType) return
    setSubmitting(true)
    // Simulate creation
    await new Promise((r) => setTimeout(r, 500))
    const newItem: ContentItem = {
      id: Date.now().toString(),
      type: selectedType,
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    }
    setItems((prev) => [newItem, ...prev])
    setDialogOpen(false)
    setSubmitting(false)
  }

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const getTypeInfo = (type: ContentItem['type']) => contentTypes.find((c) => c.key === type)!

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-24 talib-slide-in">
      {/* Scope indicator */}
      {selectedScope && (
        <div className="mb-4 talib-slide-up">
          <p className="text-xs text-[var(--muted-foreground)]">
            النطاق الحالي: <span className="font-bold text-[var(--foreground)]">{selectedScope.subjectName || selectedScope.department || 'غير محدد'}</span>
          </p>
        </div>
      )}

      {/* Content List */}
      <div className="flex flex-col gap-3">
        {items.length === 0 ? (
          <div className="talib-card !cursor-default text-center py-10 talib-slide-up">
            <div className="w-14 h-14 rounded-2xl bg-[var(--muted)] flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7 text-[var(--muted-foreground)]" />
            </div>
            <p className="font-bold text-sm text-[var(--foreground)]">لا يوجد محتوى بعد</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">اضغط على + لإضافة محتوى جديد</p>
          </div>
        ) : (
          items.map((item, idx) => {
            const info = getTypeInfo(item.type)
            const Icon = info.icon
            return (
              <div
                key={item.id}
                className="talib-card talib-slide-up flex items-start gap-3"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${info.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-sm text-[var(--foreground)] truncate">{item.title}</h3>
                    <span className="text-[10px] text-[var(--muted-foreground)] flex-shrink-0">{item.createdAt}</span>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">{item.description}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                    aria-label="تعديل"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:text-destructive hover:bg-destructive/10 transition-colors"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 max-w-[420px] w-full px-4 pointer-events-none">
        <div className="flex justify-end pointer-events-auto">
          <button
            onClick={() => openCreateDialog('lecture')}
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-200 hover:scale-110 active:scale-95"
            style={{
              background: 'linear-gradient(145deg, var(--talib-primary), var(--talib-primary-dark))',
              boxShadow: 'var(--talib-shadow)',
            }}
            aria-label="إضافة محتوى"
          >
            <Plus className="w-7 h-7" />
          </button>
        </div>
      </div>

      {/* Create Content Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[400px]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">إضافة محتوى جديد</DialogTitle>
            <DialogDescription className="text-right">اختر نوع المحتوى واملأ الحقول</DialogDescription>
          </DialogHeader>

          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-2">
            {contentTypes.map((ct) => {
              const Icon = ct.icon
              return (
                <button
                  key={ct.key}
                  onClick={() => setSelectedType(ct.key)}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-bold transition-all duration-200 ${
                    selectedType === ct.key
                      ? 'border-[var(--talib-primary)] bg-[var(--talib-primary)]/5 text-[var(--talib-primary-dark)]'
                      : 'border-[var(--border)] text-[var(--foreground)] hover:border-[var(--talib-primary)]/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${ct.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {ct.label}
                </button>
              )
            })}
          </div>

          {/* Fields */}
          <div className="flex flex-col gap-3">
            <div>
              <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">العنوان</Label>
              <Input
                placeholder="عنوان المحتوى"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 rounded-xl text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">الوصف</Label>
              <textarea
                placeholder="وصف المحتوى (اختياري)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-xl text-sm bg-transparent border border-[var(--border)] px-3 py-2 text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring resize-none"
              />
            </div>
          </div>

          <DialogFooter className="flex-row gap-2 sm:justify-start">
            <button
              onClick={handleCreate}
              disabled={!title.trim() || !selectedType || submitting}
              className="flex-1 h-11 rounded-xl font-bold text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{
                background: 'linear-gradient(145deg, var(--talib-primary), var(--talib-primary-dark))',
              }}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'نشر'}
            </button>
            <button
              onClick={() => setDialogOpen(false)}
              className="flex-1 h-11 rounded-xl font-bold text-sm border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
            >
              إلغاء
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
