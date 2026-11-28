import { useId, type ReactNode } from 'react'
import './performance.css'

type Tone = 'cyan' | 'violet' | 'blue'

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
    <b>{actual}</b><small>/ {goal} kcal</small>
  </div>
}

export function MacroBar({ label, value, target, tone }: {
  label: string; value: number; target: number; tone: Tone
}) {
  return <div className={`performanceMacro performanceMacro--${tone}`}>
    <div><span>{label}</span><b>{value} / {target} g</b></div>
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
    <path d="M9 3h17l-4 6H12L6 19H0L9 3Z" fill="currentColor" />
    <path d="M15 12h17l-5 7H17l-6 10H4l11-17Z" fill="currentColor" />
    <path d="M34 12h4L27 29h-5l12-17Z" fill="#a78bfa" />
  </svg>
}
