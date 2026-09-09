'use client'
import { useEffect, useState } from 'react'
import { Plus, Trash2, Edit3 } from 'lucide-react'

export function AdminSubjects() {
  const [subjects, setSubjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', code: '', teacherName: '', coefficient: 3, department: 'اللغة العربية وآدابها', year: 2, semester: 1 })

  const load = () => fetch('/api/subjects').then(r => r.json()).then(d => { setSubjects(Array.isArray(d) ? d : []); setLoading(false) }).catch(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('/api/subjects', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    }).then(() => { setShowForm(false); load() })
  }

  return (
    <main className="max-w-[500px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full mb-4 py-2.5 rounded-xl bg-[var(--talib-primary)] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[var(--talib-shadow)]"
      >
        <Plus className="w-4 h-4" />إضافة مادة جديدة
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="talib-card mb-4 talib-slide-up">
          <div className="flex flex-col gap-2.5">
            <input placeholder="اسم المقياس" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)]" required />
            <input placeholder="الرمز (اختياري)" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)]" />
            <input placeholder="اسم الأستاذ" value={form.teacherName} onChange={e => setForm({ ...form, teacherName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)]" />
            <input placeholder="المعامل" type="number" min={1} max={6} value={form.coefficient} onChange={e => setForm({ ...form, coefficient: parseInt(e.target.value) || 3 })} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)]" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[var(--talib-primary)] text-white font-bold text-sm">حفظ</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl bg-[var(--muted)] text-[var(--muted-foreground)] font-bold text-sm">إلغاء</button>
            </div>
          </div>
        </form>
      )}

      {loading ? <div className="flex flex-col gap-2">{[1,2,3].map(i => <div key={i} className="h-16 talib-skeleton" />)}</div> : (
        <div className="flex flex-col gap-2 talib-slide-up">
          {subjects.map((s: any) => (
            <div key={s.id} className="talib-card flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-[var(--foreground)]">{s.name}</p>
                <p className="text-[10px] text-[var(--muted-foreground)]">{s.code || '—'} · {s.teacherName || '—'} · معامل {s.coefficient}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--muted-foreground)]">{s._count.lectures} محاضرة</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

export function AdminAnnouncements() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', pinned: false })

  const load = () => fetch('/api/announcements').then(r => r.json()).then(d => { setItems(Array.isArray(d) ? d : []); setLoading(false) }).catch(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('/api/announcements', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    }).then(() => { setShowForm(false); setForm({ title: '', content: '', pinned: false }); load() })
  }

  return (
    <main className="max-w-[500px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* Fix: --talif-primary was an undefined CSS variable (typo) — the button rendered with no background color */}
      <button onClick={() => setShowForm(!showForm)} className="w-full mb-4 py-2.5 rounded-xl bg-[var(--talib-primary)] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[var(--talib-shadow)]">
        <Plus className="w-4 h-4" />إعلان جديد
      </button>
      {showForm && (
        <form onSubmit={handleCreate} className="talib-card mb-4 talib-slide-up">
          <div className="flex flex-col gap-2.5">
            <input placeholder="عنوان الإعلان" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)]" required />
            <textarea placeholder="محتوى الإعلان" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={3} className="w-full px-3 py-2 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--foreground)] outline-none focus:border-[var(--talib-primary)] resize-none" required />
            <label className="flex items-center gap-2 text-sm text-[var(--foreground)]">
              <input type="checkbox" checked={form.pinned} onChange={e => setForm({ ...form, pinned: e.target.checked })} className="w-4 h-4 rounded" />
              تثبيت الإعلان
            </label>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[var(--talib-primary)] text-white font-bold text-sm">نشر</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl bg-[var(--muted)] text-[var(--muted-foreground)] font-bold text-sm">إلغاء</button>
            </div>
          </div>
        </form>
      )}
      {loading ? <div className="flex flex-col gap-2">{[1,2].map(i => <div key={i} className="h-24 talib-skeleton" />)}</div> : (
        <div className="flex flex-col gap-2 talib-slide-up">
          {items.map((a: any) => (
            <div key={a.id} className="talib-card">
              <div className="flex items-center justify-between mb-1">
                <p className="font-bold text-sm text-[var(--foreground)]">{a.title}</p>
                {a.pinned && <span className="px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[9px] font-bold">مثبت</span>}
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">{a.content}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

// Placeholder components for other admin sections
export function AdminLectures() {
  return <PlaceholderSection title="إدارة المحاضرات" desc="اختر مادة أولاً من إدارة المواد لإضافة محاضرات" />
}
export function AdminSchedule() {
  return <PlaceholderSection title="إدارة الجدول" desc="هذه القسم قيد التطوير. حالياً يتم عرض الجدول من البيانات التجريبية." />
}
export function AdminExams() {
  return <PlaceholderSection title="إدارة الامتحانات" desc="هذه القسم قيد التطوير. حالياً يتم عرض الامتحانات من البيانات التجريبية." />
}
export function AdminAssignments() {
  return <PlaceholderSection title="إدارة الواجبات" desc="هذه القسم قيد التطوير. حالياً يتم عرض الواجبات من البيانات التجريبية." />
}

function PlaceholderSection({ title, desc }: { title: string; desc: string }) {
  return (
    <main className="max-w-[500px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      <div className="talib-card text-center py-10">
        <div className="w-14 h-14 rounded-2xl bg-[var(--talib-primary)]/10 flex items-center justify-center mx-auto mb-3">
          <Edit3 className="w-7 h-7 text-[var(--talib-primary-dark)]" />
        </div>
        <h3 className="font-bold text-base text-[var(--foreground)]">{title}</h3>
        <p className="text-sm text-[var(--muted-foreground)] mt-2 max-w-xs mx-auto">{desc}</p>
      </div>
    </main>
  )
}