import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type Tone = 'emerald' | 'rose' | 'amber' | 'neutral' | 'blue'

const tones: Record<Tone, string> = {
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  rose: 'bg-rose-50 text-rose-800 ring-rose-200',
  amber: 'bg-amber-50 text-amber-900 ring-amber-200',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  blue: 'bg-blue-50 text-blue-800 ring-blue-200',
}

/** Label status ber-tint lembut. */
export function Badge({ tone, Icon, children }: { tone: Tone; Icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums ring-1 ring-inset ${tones[tone]}`}>
      {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden />}
      {children}
    </span>
  )
}
