import { subtestStyle } from '../../lib/subtestStyle'
import type { SubtestId } from '../../types'

/** Batang nilai berwarna subtes dengan garis ambang batas. */
export function ThresholdMeter({
  subtest, value, threshold, max, label,
}: { subtest: SubtestId; value: number; threshold: number; max: number; label: string }) {
  const pct = (n: number) => `${Math.min(100, (n / max) * 100)}%`
  return (
    <div role="img" aria-label={label} className="relative py-1">
      <div className={`h-3 overflow-hidden rounded-full ${subtestStyle[subtest].soft}`}>
        <div className={`h-full rounded-full ${subtestStyle[subtest].fill}`} style={{ width: pct(value) }} />
      </div>
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-slate-900" style={{ left: pct(threshold) }} />
    </div>
  )
}
