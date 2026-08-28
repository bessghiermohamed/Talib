'use client'
import { useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Eye, EyeOff, ChevronDown } from 'lucide-react'

const DEPARTMENTS = [
  'اللغة العربية وآدابها',
  'اللغة الفرنسية وآدابها',
  'اللغة الإنجليزية وآدابها',
  'الفلسفة',
  'التاريخ',
  'الجغرافيا',
  'العلوم السياسية',
  'العلوم الإسلامية',
  'الإعلام والاتصال',
  'علم المكتبات',
]

const YEARS = [1, 2, 3, 4, 5]

type RegisterForm = {
  name: string
  email: string
  username: string
  password: string
  serialNumber: string
  department: string
  year: string
}

type FormErrors = Partial<Record<keyof RegisterForm | 'general', string>>

export function RegisterView() {
  const { setView, login } = useTalibStore()
  const [form, setForm] = useState<RegisterForm>({
    name: '',
    email: '',
    username: '',
    password: '',
    serialNumber: '',
    department: '',
    year: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const validate = (): boolean => {
    const e: FormErrors = {}
    if (!form.name.trim()) e.name = 'الاسم مطلوب'
    if (!form.email.trim()) {
      e.email = 'البريد الإلكتروني مطلوب'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'صيغة البريد غير صحيحة'
    }
    if (!form.username.trim()) {
      e.username = 'اسم المستخدم مطلوب'
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      e.username = 'يُسمح فقط بالحروف اللاتينية والأرقام والشرطة السفلية'
    }
    if (!form.password) {
      e.password = 'كلمة المرور مطلوبة'
    } else if (form.password.length < 6) {
      e.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
    }
    if (!form.serialNumber.trim()) e.serialNumber = 'رقم التسجيل مطلوب'
    if (!form.department) e.department = 'القسم مطلوب'
    if (!form.year) e.year = 'السنة مطلوبة'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          username: form.username,
          password: form.password,
          serialNumber: form.serialNumber,
          department: form.department,
          year: parseInt(form.year),
        }),
      })
      const data = await res.json()

      if (data.error) {
        setErrors({ general: data.error })
        return
      }

      // Auto-login after register
      login(data.user, [])
    } catch {
      setErrors({ general: 'حدث خطأ في الاتصال بالخادم' })
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: keyof RegisterForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  return (
    <main className="min-h-[calc(100vh-120px)] flex flex-col items-center justify-start px-6 pt-6 pb-10 talib-slide-in">
      {/* Header */}
      <div className="mb-6 talib-slide-up text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--talib-primary)] to-[var(--talib-primary-dark)] flex items-center justify-center shadow-[var(--talib-shadow)] mx-auto mb-3">
          <span className="text-white font-black text-3xl">ط</span>
        </div>
        <h1 className="text-2xl font-black text-[var(--foreground)]">إنشاء حساب</h1>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">انضم إلى طالب — رفيقك الأكاديمي</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-[360px] talib-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="talib-card !cursor-default !hover:transform-none">
          {/* General Error */}
          {errors.general && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold rounded-xl px-3 py-2.5 mb-4 text-center">
              {errors.general}
            </div>
          )}

          {/* Name */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">الاسم الكامل</Label>
            <Input
              placeholder="أحمد بن علي"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)]"
              disabled={loading}
            />
            {errors.name && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">البريد الإلكتروني</Label>
            <Input
              type="email"
              placeholder="example@talib.dz"
              dir="ltr"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)]"
              disabled={loading}
            />
            {errors.email && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.email}</p>}
          </div>

          {/* Username */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">اسم المستخدم</Label>
            <div className="relative">
              <Input
                placeholder="username"
                dir="ltr"
                value={form.username}
                onChange={(e) => updateField('username', e.target.value)}
                className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)] pr-8"
                disabled={loading}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] text-sm font-bold pointer-events-none">@</span>
            </div>
            {errors.username && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.username}</p>}
          </div>

          {/* Password */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">كلمة المرور</Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                dir="ltr"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)] pl-10"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.password}</p>}
          </div>

          {/* Serial Number */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">رقم التسجيل</Label>
            <Input
              placeholder="2024/01/001"
              dir="ltr"
              value={form.serialNumber}
              onChange={(e) => updateField('serialNumber', e.target.value)}
              className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)]"
              disabled={loading}
            />
            {errors.serialNumber && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.serialNumber}</p>}
          </div>

          {/* Department */}
          <div className="mb-3.5">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">القسم</Label>
            <div className="relative">
              <select
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                disabled={loading}
                className="w-full h-11 rounded-xl text-sm bg-[var(--muted)] border border-[var(--border)] px-3 appearance-none text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring"
              >
                <option value="">اختر القسم...</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)] pointer-events-none" />
            </div>
            {errors.department && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.department}</p>}
          </div>

          {/* Year */}
          <div className="mb-1">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">السنة الدراسية</Label>
            <div className="relative">
              <select
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
                disabled={loading}
                className="w-full h-11 rounded-xl text-sm bg-[var(--muted)] border border-[var(--border)] px-3 appearance-none text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring"
              >
                <option value="">اختر السنة...</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>السنة {y}</option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)] pointer-events-none" />
            </div>
            {errors.year && <p className="text-destructive text-[10px] font-semibold mt-1">{errors.year}</p>}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl font-bold text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
          style={{
            background: 'linear-gradient(145deg, var(--talib-primary), var(--talib-primary-dark))',
            boxShadow: 'var(--talib-shadow)',
          }}
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إنشاء الحساب'}
        </button>

        {/* Login Link */}
        <p className="text-center mt-4 text-sm text-[var(--muted-foreground)]">
          لديك حساب؟{' '}
          <button
            type="button"
            onClick={() => setView('login')}
            className="text-[var(--talib-primary-dark)] font-bold hover:underline"
          >
            سجل دخول
          </button>
        </p>
      </form>
    </main>
  )
}
