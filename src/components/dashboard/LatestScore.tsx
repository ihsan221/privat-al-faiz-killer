import { Link } from 'react-router-dom'
import type { DashboardData } from '../../lib/analytics'
import { formatDate } from '../../lib/format'
import { TOTAL_MAX } from '../../lib/scoring'
import { ButtonLink } from '../ui/Button'
import { SubtestRows } from './SubtestRows'

export function LatestScore({ data }: { data: DashboardData }) {
  const { latest, previous } = data
  if (!latest) {
    return (
      <section className="panel p-5">
        <h2 className="text-xl font-bold">Belum ada skor</h2>
        <p className="mb-4 mt-1 text-slate-600">Selesaikan satu try out untuk melihat skor TWK, TIU, dan TKP terhadap ambang batasnya.</p>
        <ButtonLink to="/tryout/simulasi-penuh">Mulai Full Try Out SKD</ButtonLink>
      </section>
    )
  }
  const { attempt, score } = latest
  const delta = previous ? score.total - previous.score.total : 0
  return (
    <section className="panel p-5">
      <h2 className="text-xl font-bold">Skor terakhir</h2>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <span className="text-6xl font-bold leading-none tabular-nums">{score.total}</span>
        <span className="text-slate-600">dari {TOTAL_MAX}</span>
        <span className={`font-semibold ${score.passed ? 'text-emerald-800' : 'text-rose-800'}`}>{score.passed ? 'Lolos ambang batas' : 'Belum lolos'}</span>
      </p>
      <p className="mb-4 text-sm text-slate-600">
        <Link to={`/results/${attempt.id}`} className="link inline-flex min-h-11 items-center">{attempt.title}</Link>, {formatDate(attempt.finishedAt)}
        {delta !== 0 && `, ${delta > 0 ? 'naik' : 'turun'} ${Math.abs(delta)} poin`}
      </p>
      <SubtestRows scores={score.subtests} />
    </section>
  )
}
