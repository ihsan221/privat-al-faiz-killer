import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getPace, type ScoredAttempt } from '../../lib/analytics'
import { formatDate, formatDuration } from '../../lib/format'
import { SUBTEST_ORDER } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { Segmented } from '../ui/Segmented'

type Filter = 'semua' | 'lolos' | 'belum'

const matches = (a: ScoredAttempt, f: Filter) => f === 'semua' || a.score.passed === (f === 'lolos')

const columns = 'md:grid-cols-[minmax(0,1fr)_8rem_repeat(3,6.5rem)_9.5rem]'

/** Semua hasil dalam satu tabel, terbaru di atas. */
export function AttemptList({ attempts }: { attempts: ScoredAttempt[] }) {
  const [filter, setFilter] = useState<Filter>('semua')
  const options = ([['semua', 'Semua'], ['lolos', 'Lolos'], ['belum', 'Belum lolos']] as const).map(([value, label]) => ({
    value: value as Filter, label, count: attempts.filter((a) => matches(a, value)).length,
  }))
  const visible = [...attempts].reverse().filter((a) => matches(a, filter))

  return (
    <section>
      <Segmented label="Saring hasil" value={filter} options={options} onChange={setFilter} />
      {visible.length ? (
        <div className="panel mt-3">
          <div aria-hidden className={`hidden gap-x-4 bg-blue-100 px-5 py-2 text-sm font-semibold md:grid ${columns}`}>
            <span>Try out</span><span>Total</span>
            {SUBTEST_ORDER.map((id) => <span key={id} className={subtestStyle[id].ink}>{id}</span>)}
            <span>Waktu</span>
          </div>
          <ul>
            {visible.map(({ attempt, score }) => (
              <li key={attempt.id} className="border-t border-hairline first:border-t-0">
                <Link to={`/results/${attempt.id}`} className={`group grid grid-cols-3 items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-blue-50 sm:px-5 ${columns}`}>
                  <span className="col-span-2 md:col-span-1">
                    <span className="block text-lg font-bold underline-offset-4 group-hover:underline">{attempt.title}</span>
                    <span className="block text-sm text-slate-600">{formatDate(attempt.finishedAt)}</span>
                  </span>
                  <span className="text-right md:text-left">
                    <span className="block text-3xl font-bold leading-none tabular-nums">{score.total}</span>
                    <span className={`text-sm font-semibold ${score.passed ? 'text-emerald-800' : 'text-rose-800'}`}>{score.passed ? 'Lolos' : 'Belum lolos'}</span>
                  </span>
                  {SUBTEST_ORDER.map((id) => {
                    const s = score.subtests.find((x) => x.subtest === id)
                    const gap = s ? s.score - s.threshold : 0
                    return (
                      <span key={id} className="tabular-nums">
                        <span className={`text-sm font-semibold md:sr-only ${subtestStyle[id].ink}`}>{id} </span>
                        {s ? (
                          <>
                            <span className="text-xl font-bold">{s.score}</span>
                            <span className={`block text-sm font-medium ${gap < 0 ? 'text-rose-800' : 'text-emerald-800'}`}>{gap < 0 ? `kurang ${-gap}` : `lebih ${gap}`}</span>
                          </>
                        ) : <span className="text-sm text-slate-600">tidak diuji</span>}
                      </span>
                    )
                  })}
                  <span className="col-span-3 text-sm text-slate-700 md:col-span-1">
                    {formatDuration(attempt.usedSec)}<span className="md:hidden">, </span>
                    <span className="text-slate-600 md:block">{getPace(attempt)} detik per soal</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="panel mt-3 p-5 text-slate-700">
          {filter === 'lolos' ? 'Belum ada try out yang lolos. Latih dulu topik terlemahmu di Dashboard.' : 'Semua try out kamu sudah lolos.'}
        </p>
      )}
    </section>
  )
}
