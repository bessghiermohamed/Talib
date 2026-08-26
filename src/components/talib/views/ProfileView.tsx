'use client'
import { useTalibStore } from '@/lib/talib-store'
import { Shield, LogOut, GraduationCap, BookOpen, User } from 'lucide-react'

export function ProfileView() {
  const { isAdmin, setAdmin } = useTalibStore()

  return (
    <main className="max-w-[420px] mx-auto px-4 pt-5 pb-6 talib-slide-in">
      {/* بطاقة الطالب */}
      <div className="talib-card mb-4 talib-slide-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[var(--talib-primary)] flex items-center justify-center shadow-[var(--talib-shadow)]">
            <span className="text-white font-black text-2xl">أ</span>
          </div>
          <div>
            <h2 className="font-black text-lg text-[var(--foreground)]">أحمد بن علي</h2>
            <p className="text-xs text-[var(--muted-foreground)]">ahmed@talib.dz</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="bg-[var(--talib-primary)]/10 text-[var(--talib-primary-dark)] px-2 py-0.5 rounded-full text-[10px] font-bold">السنة 2</span>
              <span className="bg-[var(--talib-primary)]/10 text-[var(--talib-primary-dark)] px-2 py-0.5 rounded-full text-[10px] font-bold">ملمح لغة</span>
            </div>
          </div>
        </div>
      </div>

      {/* معلومات القسم */}
      <div className="talib-card mb-4 talib-slide-up">
        <h3 className="font-bold text-sm text-[var(--muted-foreground)] mb-3">معلوماتي الأكاديمية</h3>
        <div className="flex flex-col gap-3">
          <InfoRow icon={<BookOpen className="w-4 h-4" />} label="التخصص" value="اللغة العربية وآدابها" />
          <InfoRow icon={<GraduationCap className="w-4 h-4" />} label="السنة" value="السنة الثانية - الفصل الأول" />
          <InfoRow icon={<User className="w-4 h-4" />} label="الفوج" value="فوج 01" />
        </div>
      </div>

      {/* تبديل وضع المسؤول */}
      <button
        onClick={() => setAdmin(!isAdmin)}
        className={`w-full talib-card flex items-center justify-between talib-slide-up ${isAdmin ? '!border-2 !border-[var(--talib-primary)]' : ''}`}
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