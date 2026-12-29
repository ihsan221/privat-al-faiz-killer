import { Link } from 'react-router-dom'
import type { DashboardData, TopicRow } from '../../lib/analytics'
import { bankHref } from '../../lib/filters'
import { formatPercent } from '../../lib/format'
import { SUBTEST_ORDER, SUBTESTS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { ThresholdMeter } from '../ui/ThresholdMeter'

/** Selisih dari angka yang tampil, supaya cocok dengan persentasenya. */
const gapOf = (t: TopicRow) => Math.round((t.mastery ?? 0) * 100) - Math.round(t.target * 100)

function TopicLine({ topic: t }: { topic: TopicRow }) {
  const gap = gapOf(t)
  return (
    <li className="border-t border-hairline">
      <Link
        to={bankHref({ topic: t.topic })}
        className="grid min-h-11 grid-cols-[1fr_4.5rem_2.75rem_4.5rem] items-center gap-3 px-4 py-1.5 transition-colors hover:bg-blue-50"
      >
        <span className="truncate font-medium">{t.topic}</span>
        {t.mastery === undefined ? (
          <span className="col-span-3 text-right text-sm text-slate-600">{t.questionCount} soal, belum dicoba</span>
        ) : (
          <>
            <ThresholdMeter
              subtest={t.subtest}
              value={t.mastery}
              threshold={t.target}
              max={1}
              label={`Penguasaan ${formatPercent(t.mastery)}, target ${formatPercent(t.target)}`}
            />
            <span className="text-right font-bold tabular-nums">{formatPercent(t.mastery)}</span>
            <span className={`text-right text-sm font-medium tabular-nums ${gap < 0 ? 'text-rose-800' : 'text-emerald-800'}`}>{gap < 0 ? `kurang ${-gap}` : 'cukup'}</span>
          </>
        )}
      </Link>
    </li>
  )
}

export function TopicMap({ data }: { data: DashboardData }) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4">
        <h2 className="text-xl font-bold">Penguasaan per topik</h2>
        <p className="text-sm text-slate-600">Yang paling lemah di atas. Garis hitam adalah target untuk lolos.</p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {SUBTEST_ORDER.map((id) => {
          const topics = data.topics
            .filter((t) => t.subtest === id)
            // Topik tanpa data tidak bisa dinilai, jadi diletakkan di bawah.
            .sort((a, b) => (a.mastery === undefined ? 1 : 0) - (b.mastery === undefined ? 1 : 0) || gapOf(a) - gapOf(b))
          return (
            <div key={id} className="panel">
              <div className={`flex items-baseline justify-between gap-3 px-4 py-2.5 ${subtestStyle[id].block}`}>
                <h3 className="truncate font-bold">{id}, {SUBTESTS[id].name}</h3>
                <p className="shrink-0 text-sm">rata-rata <span className="text-base font-bold tabular-nums">{data.subtestAverages[id]}</span></p>
              </div>
              <ul>{topics.map((t) => <TopicLine key={t.topic} topic={t} />)}</ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
