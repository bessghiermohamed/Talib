'use client'
import { useState } from 'react'
import { useTalibStore } from '@/lib/talib-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Eye, EyeOff } from 'lucide-react'

type LoginForm = {
  email: string
  password: string
}

type FormErrors = {
  email?: string
  password?: string
  general?: string
}

export function LoginView() {
  const { setView, login } = useTalibStore()
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!form.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة'
    }
    if (!form.password) {
      newErrors.password = 'كلمة المرور مطلوبة'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleGuestLogin = () => {
    login(
      {
        id: 'guest-user',
        name: 'زائر',
        email: 'guest@talib.local',
        role: 'student',
        isOwner: false,
      },
      []
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      })
      const data = await res.json()

      if (data.error) {
        setErrors({ general: data.error })
        return
      }

      login(data.user, data.scopes || [])
    } catch {
      setErrors({ general: 'حدث خطأ في الاتصال بالخادم' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-120px)] flex flex-col items-center justify-center px-6 talib-slide-in">
      {/* Logo */}
      <div className="mb-10 talib-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--talib-primary)] to-[var(--talib-primary-dark)] flex items-center justify-center shadow-[var(--talib-shadow)] mx-auto mb-4">
          <span className="text-white font-black text-4xl">ط</span>
        </div>
        <h1 className="text-3xl font-black text-[var(--foreground)] text-center">طالب</h1>
        <p className="text-sm text-[var(--muted-foreground)] text-center mt-1">رفيقك الأكاديمي</p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-[360px] talib-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="talib-card !cursor-default !hover:transform-none mb-4">
          {/* General Error */}
          {errors.general && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold rounded-xl px-3 py-2.5 mb-4 text-center">
              {errors.general}
            </div>
          )}

          {/* Email Field */}
          <div className="mb-4">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">
              البريد الإلكتروني
            </Label>
            <Input
              type="email"
              placeholder="example@talib.dz"
              dir="ltr"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-11 rounded-xl text-sm bg-[var(--muted)] border-[var(--border)]"
              disabled={loading}
            />
            {errors.email && (
              <p className="text-destructive text-[10px] font-semibold mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="mb-2">
            <Label className="text-xs font-bold text-[var(--muted-foreground)] mb-1.5 block">
              كلمة المرور
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                dir="ltr"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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
            {errors.password && (
              <p className="text-destructive text-[10px] font-semibold mt-1">{errors.password}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl font-bold text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(145deg, var(--talib-primary), var(--talib-primary-dark))',
            boxShadow: 'var(--talib-shadow)',
          }}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'تسجيل الدخول'
          )}
        </button>

        <div className="flex items-center gap-3 my-5" aria-hidden="true">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs text-[var(--muted-foreground)]">أو</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full h-11 rounded-xl font-bold text-sm text-[var(--foreground)] border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          الدخول كزائر
        </button>

        {/* Register Link */}
        <p className="text-center mt-5 text-sm text-[var(--muted-foreground)]">
          ليس لديك حساب؟{' '}
          <button
            type="button"
            onClick={() => setView('register')}
            className="text-[var(--talib-primary-dark)] font-bold hover:underline"
          >
            إنشاء حساب
          </button>
        </p>
      </form>
    </main>
  )
}
