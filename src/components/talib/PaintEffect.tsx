'use client'
import { useTalibStore } from '@/lib/talib-store'

export function PaintEffect() {
  const { isDarkMode } = useTalibStore()
  const paintLight = isDarkMode ? '#FF7777' : '#DDD6FE'
  const paintMain = isDarkMode ? '#EF4444' : '#8B5CF6'
  const paintDark = isDarkMode ? '#8B1820' : '#6D28D9'

  return (
    <div
      id="talib-paint"
      className="talib-paint"
      style={{
        '--paint-light': paintLight,
        '--paint-main': paintMain,
        '--paint-dark': paintDark,
      } as React.CSSProperties}
    >
      <span className="paint-drop"></span>
      <span className="paint-drop"></span>
    </div>
  )
}