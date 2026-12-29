import type { QuestionStatus, TopicRow } from '../../lib/analytics'
import { formatPercent } from '../../lib/format'
import { SUBTEST_ORDER } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { SubtestIcon } from '../ui/SubtestIcon'

/** Cakupan bank soal: berapa yang selalu tepat, pernah salah, dan belum disentuh. */
export function BankProgress({ status, total }: { status: QuestionStatus; total: number }) {
  const wrong = status.everWrong.size
  const right = status.answered.size - wrong
  const parts = [
    { label: 'selalu tepat', count: right, className: 'bg-emerald-700' },
    { label: 'pernah salah', count: wrong, className: 'bg-rose-400' },
    { label: 'belum', count: total - right - wrong, className: 'bg-slate-200' },
  ]
  return (
    <section className="panel p-4">
      <h2 className="font-bold">
        <span className="text-2xl font-bold tabular-nums">{status.answered.size}</span> dari {total} soal dikerjakan
      </h2>
      <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden">
        {parts.map((p) => p.count > 0 && <span key={p.label} className={p.className} style={{ flexGrow: p.count }} />)}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span aria-hidden className={`h-2.5 w-2.5 ${p.className}`} />
            <span><span className="font-bold tabular-nums text-slate-900">{p.count}</span> {p.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function TopicNav({ topics, active, onSelect }: { topics: TopicRow[]; active: string; onSelect: (topic: string) => void }) {
  return (
    <nav aria-label="Topik" className="panel p-3">
      {SUBTEST_ORDER.map((id) => (
        <div key={id} className="mb-2 last:mb-0">
          <h3 className={`flex items-center gap-2 px-2 py-2 font-bold ${subtestStyle[id].ink}`}><SubtestIcon subtest={id} size={18} />{id}</h3>
          <ul>
            {topics.filter((t) => t.subtest === id).map((t) => {
              const on = t.topic === active
              return (
                <li key={t.topic}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => onSelect(on ? '' : t.topic)}
                    className={`grid w-full grid-cols-[1fr_2.75rem_2.5rem] items-center gap-2 rounded-lg min-h-11 px-2 py-1.5 text-left text-sm transition-colors ${
                      on ? `${subtestStyle[id].soft} font-bold ${subtestStyle[id].ink}` : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{t.topic}</span>
                    <span aria-hidden className={`h-1.5 overflow-hidden ${on ? 'bg-white' : 'bg-slate-200'}`}>
                      <span className={`block h-full ${subtestStyle[id].fill}`} style={{ width: `${(t.mastery ?? 0) * 100}%` }} />
                    </span>
                    <span className="text-right tabular-nums">
                      {t.mastery === undefined ? <span className="text-slate-600">baru</span> : formatPercent(t.mastery)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
