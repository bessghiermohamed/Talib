'use client'
import { useTalibStore } from '@/lib/talib-store'
import { Shield, LogOut, GraduationCap, BookOpen, User, ShieldCheck } from 'lucide-react'

export function ProfileView() {
  const { currentUser, isSupervisor, isAdmin, setAdmin, setView, logout } = useTalibStore()

  // Fix: admin mode is restricted to owner accounts. Previously the toggle
  // was rendered for EVERY logged-in student, giving any user full write
  // access to the admin dashboard.
  const canAdmin = Boolean(currentUser && (currentUser.isOwner === true || currentUser.role === 'owner'))

  // Fix: neutral placeholders instead of the hard-coded demo student
  // ('أحمد بن علي' / 'ahmed@talib.dz') that masked missing profile data.
  const displayName = currentUser?.name || 'طالب'
  const displayEmail = currentUser?.email || '—'
  const initials = displayName.charAt(0)
  const yearLabel = currentUser?.year ? `السنة ${currentUser.year}` : '—'
  const deptLabel = currentUser?.department || '—'

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* Supervisor Dashboard Button */}
      {isSupervisor && (
        <button
          onClick={() => setView('supervisor_scopes')}
          className="w-full talib-card mb-4 !cursor-pointer talib-slide-up border-2 border-yellow-500/50 flex items-center justify-between group"
          style={{ animationDelay: '0s' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div className="text-right">
              <p className="font-black text-sm text-[var(--foreground)] group-hover:text-[var(--talib-primary-dark)] transition-colors">
                لوحة الإشراف
              </p>
              <p className="text-[10px] text-[var(--muted-foreground)]">إدارة المحتوى والأشخاص والتبليغات</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
            <svg className="w-4 h-4 text-yellow-600 -rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      )}

      {/* بطاقة الطالب */}
      <div className="talib-card mb-4 talib-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[var(--talib-primary)] flex items-center justify-center shadow-[var(--talib-shadow)]">
            <span className="text-white font-black text-2xl">{initials}</span>
          </div>
          <div>
            <h2 className="font-black text-lg text-[var(--foreground)]">{displayName}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">{displayEmail}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="bg-[var(--talib-primary)]/10 text-[var(--talib-primary-dark)] px-2 py-0.5 rounded-full text-[10px] font-bold">{yearLabel}</span>
              <span className="bg-[var(--talib-primary)]/10 text-[var(--talib-primary-dark)] px-2 py-0.5 rounded-full text-[10px] font-bold">{deptLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* معلومات القسم */}
      <div className="talib-card mb-4 talib-slide-up" style={{ animationDelay: '0.1s' }}>
        <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3">معلوماتي الأكاديمية</h3>
        <div className="flex flex-col gap-3">
          <InfoRow icon={<BookOpen className="w-4 h-4" />} label="التخصص" value={currentUser?.department || '—'} />
          <InfoRow icon={<GraduationCap className="w-4 h-4" />} label="السنة" value={currentUser?.year ? `السنة ${currentUser.year}` : '—'} />
          <InfoRow icon={<User className="w-4 h-4" />} label="الفوج" value={currentUser?.groupName || 'غير منضم لفوج'} />
        </div>
      </div>

      {/* تبديل وضع المسؤول — للمالك فقط */}
      {canAdmin && (
      <button
        onClick={() => setAdmin(!isAdmin)}
        className={`w-full talib-card flex items-center justify-between talib-slide-up ${isAdmin ? '!border-2 !border-[var(--talib-primary)]' : ''}`}
        style={{ animationDelay: '0.15s' }}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAdmin ? 'bg-[var(--talib-primary)]' : 'bg-[var(--talib-primary)]/10'}`}>
            <Shield className={`w-5 h-5 ${isAdmin ? 'text-white' : 'text-[var(--talib-primary-dark)]'}`} />
          </div>
          <div className="text-right">
            <p className="font-bold text-sm text-[var(--foreground)]">وضع المسؤول</p>
            <p className="text-[10px] text-[var(--muted-foreground)]">{isAdmin ? 'لوحة التحكم مفعّلة' : 'الدخول إلى لوحة التحكم'}</p>
          </div>
        </div>
        <div className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ${isAdmin ? 'bg-[var(--talib-primary)]' : 'bg-[var(--border)]'}`}>
          <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${isAdmin ? '-translate-x-5' : 'translate-x-0'}`} />
        </div>
      </button>
      )}

      {/* Logout */}
      <button
        onClick={logout}
        className="w-full talib-card flex items-center justify-between mt-4 talib-slide-up !cursor-pointer group"
        style={{ animationDelay: '0.2s' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-destructive/10">
            <LogOut className="w-5 h-5 text-destructive" />
          </div>
          <div className="text-right">
            <p className="font-bold text-sm text-[var(--foreground)] group-hover:text-destructive transition-colors">تسجيل الخروج</p>
            <p className="text-[10px] text-[var(--muted-foreground)]">خروج من الحساب الحالي</p>
          </div>
        </div>
      </button>
    </main>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
        {icon}
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <span className="text-xs font-bold text-[var(--foreground)]">{value}</span>
    </div>
  )
}