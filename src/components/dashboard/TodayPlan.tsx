import { Link } from 'react-router-dom'
import type { DashboardData } from '../../lib/analytics'
import { bankHref } from '../../lib/filters'
import { formatPercent } from '../../lib/format'

/** Langkah belajar yang dipilih dari data latihan, yang terpenting di atas. */
export function TodayPlan({ data, questionCount }: { data: DashboardData; questionCount: number }) {
  const steps = data.weakest.map((w) => ({
    to: `/drill?topik=${encodeURIComponent(w.topic)}`,
    count: data.topics.find((t) => t.topic === w.topic && t.subtest === w.subtest)?.questionCount ?? 0,
    title: w.topic,
    reason: `${w.subtest}, penguasaan ${formatPercent(w.mastery)} dari target ${formatPercent(w.target)}`,
  }))
  if (data.status.everWrong.size) {
    steps.push({ to: '/drill?status=salah', count: data.status.everWrong.size, title: 'Ulangi yang salah', reason: 'Pernah kamu jawab kurang tepat' })
  }
  const fresh = questionCount - data.status.answered.size
  if (fresh > 0) steps.push({ to: bankHref({ history: 'belum' }), count: fresh, title: 'Coba soal baru', reason: 'Belum pernah kamu kerjakan' })
  if (!steps.length) return null

  return (
    <section className="panel">
      <h2 className="px-5 pb-3 pt-5 text-xl font-bold">Latihan yang disarankan</h2>
      <ul>
        {steps.map((s) => (
          <li key={s.title} className="border-t border-hairline">
            <Link to={s.to} className="group flex min-h-11 items-center justify-between gap-4 px-5 py-2.5 transition-colors hover:bg-blue-50">
              <span className="min-w-0">
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-sm text-slate-600">{s.reason}</span>
              </span>
              <span className="link shrink-0 tabular-nums">{s.count} soal</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
