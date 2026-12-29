import { formatClock } from '../../lib/format'
import { isStarted } from '../../lib/session'
import type { Catalog, CatSession } from '../../types'
import { ButtonLink } from '../ui/Button'

/** Try out yang belum selesai, dengan bulatan untuk tiap soalnya. */
export function SessionRow({ sessions, catalog }: { sessions: CatSession[]; catalog: Catalog }) {
  // Sesi dari try out yang sudah tidak ada dilewati.
  const tryoutOf = (s?: CatSession) => catalog.tryouts.find((t) => t.id === s?.tryoutId)
  const session = sessions.filter((s) => tryoutOf(s) && isStarted(s)).sort((a, b) => b.lastSavedAt.localeCompare(a.lastSavedAt))[0]
  const tryout = tryoutOf(session)
  if (!tryout) return null
  const ids = session.questionIds
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-sun-deep bg-sun-soft p-4 sm:px-5 md:flex-row md:items-center md:gap-8">
      <div>
        <h2 className="text-lg font-bold">Lanjutkan {tryout.title}</h2>
        <p className="tabular-nums text-slate-700">{ids.filter((id) => session.answers[id]).length} dari {ids.length} soal terjawab, sisa waktu {formatClock(session.remainingSec)}</p>
      </div>
      <div aria-hidden className="flex flex-1 flex-wrap gap-1">
        {ids.map((id) => (
          <span key={id} className={`bubble h-3.5 w-3.5 !border ${session.doubtful.includes(id) ? '!bg-sun' : session.answers[id] ? 'bubble-on' : ''}`} />
        ))}
      </div>
      <ButtonLink to={`/tryout/${tryout.id}`} className="shrink-0 self-start md:self-auto">Lanjutkan</ButtonLink>
    </section>
  )
}
