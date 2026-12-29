import { lazy, Suspense, useState } from 'react'
import { getPace, type DashboardData } from '../../lib/analytics'
import { SUBTEST_ORDER, SUBTESTS, TARGET_SECONDS, TOTAL_MAX, TOTAL_THRESHOLD } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { Segmented } from '../ui/Segmented'
import type { TrendSeries } from './ScoreTrendChart'

// Pustaka grafik cukup besar, jadi dimuat setelah halaman tampil.
const ScoreTrendChart = lazy(() => import('./ScoreTrendChart').then((m) => ({ default: m.ScoreTrendChart })))

const views = ['Total', 'Per subtes'] as const

export function TrendPanel({ data }: { data: DashboardData }) {
  const [active, setActive] = useState<(typeof views)[number]>('Total')
  const { full, best, averageTotal, latest } = data
  if (!latest) return null

  const growth = latest.score.total - full[0].score.total
  const pace = getPace(latest.attempt)
  const series: TrendSeries[] = active === 'Total'
    ? [{ name: 'Total', color: '#1f708d', threshold: TOTAL_THRESHOLD, values: full.map((f) => f.score.total) }]
    : SUBTEST_ORDER.map((id) => ({
        name: id,
        color: subtestStyle[id].hex,
        threshold: SUBTESTS[id].threshold,
        values: full.map((f) => f.score.subtests.find((x) => x.subtest === id)!.score),
      }))
  const stats = [
    { label: 'Skor terbaik', value: best, note: `dari ${full.length} simulasi lengkap` },
    { label: 'Rata-rata', value: averageTotal, note: `${Math.abs(averageTotal - TOTAL_THRESHOLD)} ${averageTotal >= TOTAL_THRESHOLD ? 'di atas' : 'di bawah'} batas lolos` },
    { label: 'Sejak simulasi pertama', value: `${growth > 0 ? '+' : ''}${growth}`, note: `dari skor ${full[0].score.total}` },
    { label: 'Waktu per soal', value: `${pace} dtk`, note: `jatah ujian ${TARGET_SECONDS} detik` },
  ]

  return (
    <section className="panel">
      <div className="min-w-0 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Tren skor</h2>
          <Segmented label="Skor yang ditampilkan" value={active} options={views.map((v) => ({ value: v, label: v }))} onChange={setActive} />
        </div>
        <Suspense fallback={<div className="h-64" />}>
          <ScoreTrendChart points={full.map((f) => f.attempt)} series={series} max={active === 'Total' ? TOTAL_MAX : 225} />
        </Suspense>
      </div>
      <dl className="grid border-t border-hairline sm:grid-cols-2">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline gap-2 border-b border-hairline px-5 py-2.5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0 sm:odd:border-r">
            <dt className="text-sm text-slate-600">{s.label}, {s.note}</dt>
            <dd className="ml-auto whitespace-nowrap text-xl font-bold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
