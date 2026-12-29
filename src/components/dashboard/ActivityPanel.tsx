import type { DashboardData } from '../../lib/analytics'
import { formatShortDate, formatWeekday } from '../../lib/format'

export function ActivityPanel({ streak, daily }: Pick<DashboardData, 'streak' | 'daily'>) {
  const max = Math.max(1, ...daily.map((d) => d.count))
  const week = daily.slice(-7).reduce((sum, d) => sum + d.count, 0)

  return (
    <section className="panel flex flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{week} soal minggu ini</h2>
          <p className="mt-1 text-slate-600">
            {streak.doneToday ? 'Hari ini sudah latihan.' : streak.count ? 'Latihan hari ini agar streak berlanjut.' : 'Satu soal hari ini memulai streak baru.'}
          </p>
        </div>
        <p className="flex shrink-0 items-center gap-1.5 bg-sun-soft px-3 py-1.5 font-bold tabular-nums text-blue-950">
          {streak.count} hari berturut-turut
        </p>
      </div>
      <ol aria-label="Soal per hari, 14 hari terakhir" className="mt-5 grid flex-1 grid-cols-[repeat(14,1fr)] gap-1 sm:gap-1.5">
        {daily.map(({ date, count }, i) => (
          <li key={date.toISOString()} title={`${formatShortDate(date.toISOString())}: ${count} soal`} className="flex min-w-0 flex-col">
            <span className="flex min-h-[5rem] flex-1 flex-col justify-end">
              {count > 0 && <span className="mb-1 text-center text-xs font-semibold tabular-nums text-slate-700">{count}</span>}
              <span
                aria-hidden
                className={`rounded-md ${count ? 'bg-blue-500' : 'bg-slate-200'}`}
                style={{ height: count ? `${Math.max(8, (count / max) * 75)}%` : 6 }}
              />
            </span>
            <span className={`mt-1.5 text-center text-xs ${i === daily.length - 1 ? 'font-bold text-slate-900' : 'text-slate-600'}`}>
              <span aria-hidden>{formatWeekday(date).slice(0, 1)}</span>
              <span className="sr-only">{formatShortDate(date.toISOString())}, {count} soal</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
