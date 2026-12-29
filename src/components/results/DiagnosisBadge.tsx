import { CircleCheck, CircleDashed, CircleX, Clock, Zap } from 'lucide-react'
import type { Diagnosis } from '../../lib/scoring'

const config: Record<Diagnosis, { label: string; className: string; Icon: typeof Zap }> = {
  'cepat-benar': { label: 'Cepat & Benar', className: 'bg-emerald-100 text-emerald-900', Icon: CircleCheck },
  'lambat-benar': { label: 'Lambat tapi Benar', className: 'bg-blue-100 text-blue-900', Icon: Clock },
  'cepat-salah': { label: 'Cepat tapi Salah', className: 'bg-amber-100 text-amber-900', Icon: Zap },
  'lambat-salah': { label: 'Lambat & Salah', className: 'bg-rose-100 text-rose-900', Icon: CircleX },
  kosong: { label: 'Tidak dijawab', className: 'bg-slate-100 text-slate-700', Icon: CircleDashed },
}

export const diagnosisLabel = (d: Diagnosis) => config[d].label

export function DiagnosisBadge({ value }: { value: Diagnosis }) {
  const { label, className, Icon } = config[value]
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium ${className}`}>
      <Icon size={14} aria-hidden />
      {label}
    </span>
  )
}
