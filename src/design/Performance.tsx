import { useId, type ReactNode } from 'react'
import './performance.css'

type Tone = 'cyan' | 'violet' | 'blue' | 'gold'

function ratio(value: number, target: number) {
  return target > 0 ? Math.max(0, Math.min(1, value / target)) : 0
}

export function CalorieRing({ value, target, className = '' }: { value: number; target: number; className?: string }) {
  const gradientId = useId()
  const actual = value.toLocaleString('fr-FR')
  const goal = target.toLocaleString('fr-FR')

  return <div className={`performanceRing ${className}`} role="img" aria-label={`${actual} kilocalories planifiées sur ${goal}`}>
    <svg viewBox="0 0 128 128" aria-hidden="true">
      <defs><linearGradient id={gradientId} x1="16%" y1="0%" x2="89%" y2="100%">
        <stop stopColor="var(--performance-cyan)" />
        <stop offset=".51" stopColor="#64e5ff" />
        <stop offset="1" stopColor="var(--performance-violet)" />
      </linearGradient></defs>
      <circle className="performanceRingTrack" cx="64" cy="64" r="54" />
      {value > 0 && target > 0 && <circle className="performanceRingFill" cx="64" cy="64" r="54"
        pathLength="100" stroke={`url(#${gradientId})`} strokeDasharray={`${ratio(value, target) * 100} 100`} transform="rotate(-90 64 64)" />}
    </svg>
    <svg className="performanceFlame" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13 2c1 5 5 7 5 12a6 6 0 0 1-12 0c0-2 1-4 3-6 0 2 1 3 2 3 2-3 2-6 2-9Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
    <b>{actual}</b><small>/ {goal} kcal</small>
  </div>
}

const macroSymbols = {
  protein: 'M5 3v7m3-7v7M2 3v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M5 10v11m13 0V3c-3 1-5 6-5 10h5',
  carbs: 'M9 20c0-7 3-13 8-17m-6 13c-5 1-7-1-7-4 5 0 6 2 7 4Zm3-6c-4 0-5-2-4-5 3 1 4 3 4 5Zm-2 6c2-4 4-5 8-4-1 4-4 5-8 4Z',
  fat: 'M12 2c-3 5-7 9-7 13a7 7 0 0 0 14 0c0-4-4-8-7-13Z',
}

export function MacroBar({ label, value, target, tone, symbol }: {
  label: string; value: number; target: number; tone: Tone; symbol?: keyof typeof macroSymbols
}) {
  return <div className={`performanceMacro performanceMacro--${tone}`}>
    {symbol && <svg className="performanceMacroIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={macroSymbols[symbol]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>}
    <div className="performanceMacroNumbers"><span>{label}</span><b>{value} / {target} g</b></div>
    <div className="performanceTrack" aria-hidden="true"><i style={{ width: `${ratio(value, target) * 100}%` }} /></div>
  </div>
}

export function MetricTile({ label, value, icon, tone = 'cyan', onClick }: {
  label: string; value: string; icon: ReactNode; tone?: Tone; onClick: () => void
}) {
  return <button className={`performanceSurface performanceMetric performanceMetric--${tone}`} onClick={onClick}>
    {icon}<small>{label}</small><b>{value}</b>
  </button>
}

export function BrandMark() {
  return <svg viewBox="0 0 38 32" width="38" height="32" fill="none" aria-hidden="true">
    <path d="M11 3h11l-5 7H6l5-7ZM5 12h11L5 28H0l-1-4 6-12Z" fill="currentColor" />
    <path d="M24 3h12l-5 7H19l5-7ZM18 12h12l-12 16H8l10-16Z" fill="currentColor" />
  </svg>
}
