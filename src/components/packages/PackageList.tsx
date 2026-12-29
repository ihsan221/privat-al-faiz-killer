import { formatClock } from '../../lib/format'
import { pickQuestions, scoreAttempt, SUBTEST_ORDER, SUBTESTS } from '../../lib/scoring'
import { isStarted } from '../../lib/session'
import { subtestStyle } from '../../lib/subtestStyle'
import type { Catalog, CatSession, Tryout, TryoutPackage, UserData } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Link } from 'react-router-dom'

interface Best { attemptId: string; total: number; max: number; passed: boolean }

/** Keadaan satu try out: sedang berjalan, skor terbaik, atau belum dikerjakan. */
function TryoutState({ session, best }: { session?: CatSession; best?: Best }) {
  if (session) {
    const done = session.questionIds.filter((id) => session.answers[id]).length
    return <p className="font-semibold tabular-nums">{done} dari {session.questionIds.length} terjawab, sisa {formatClock(session.remainingSec)}</p>
  }
  if (!best) return <p>Belum dikerjakan</p>
  return (
    <Link to={`/results/${best.attemptId}`} className="inline-flex min-h-11 items-center font-semibold tabular-nums underline underline-offset-4">
      Skor terbaik {best.total} dari {best.max}, {best.passed ? 'lolos' : 'belum lolos'}
    </Link>
  )
}

/** Dua pilihan: full try out SKD, atau satu subtes saja. */
export function PackageList({ catalog, user }: { catalog: Catalog; user: UserData }) {
  const best = new Map<string, Best>()
  for (const attempt of user.attempts) {
    const { total, max, passed } = scoreAttempt(attempt, catalog.questions)
    if (total > (best.get(attempt.tryoutId)?.total ?? -1)) best.set(attempt.tryoutId, { attemptId: attempt.id, total, max, passed })
  }
  const sessions = new Map(user.sessions.filter(isStarted).map((s) => [s.tryoutId, s]))

  const items = catalog.packages.flatMap((pkg) => {
    const tryout = catalog.tryouts.find((t) => t.id === pkg.tryoutIds[0])
    return tryout ? [{ pkg, tryout }] : []
  })
  const full = items.filter(({ pkg }) => pkg.subtests.length > 1)
  const single = items.filter(({ pkg }) => pkg.subtests.length === 1)

  const compositionOf = (tryout: Tryout) => {
    const questions = pickQuestions(catalog.questions, tryout.questionIds)
    return SUBTEST_ORDER.map((id) => `${questions.filter((q) => q.subtest === id).length} ${id}`).join(', ')
  }
  const actions = (pkg: TryoutPackage, tryout: Tryout, big = false) => {
    const label = sessions.has(tryout.id) ? 'Lanjutkan' : best.has(tryout.id) ? 'Ulangi' : 'Mulai'
    const size = big ? '!px-6 !py-3 !text-lg' : ''
    return (
      <div className="flex flex-wrap gap-2">
        <ButtonLink to={`/tryout/${tryout.id}`} aria-label={`${label} ${pkg.title}`} className={size}>{label}</ButtonLink>
        <ButtonLink to={`/drill?paket=${tryout.id}`} variant="secondary" aria-label={`Drill ${pkg.title}`} className={size}>Drill</ButtonLink>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {full.map(({ pkg, tryout }) => (
        <section key={pkg.id} className="rounded-3xl bg-sun px-6 py-7 sm:px-9">
          <h2 className="text-3xl font-bold sm:text-4xl">{pkg.title}</h2>
          <p className="mt-1.5 text-lg">{pkg.description}</p>
          <p className="mt-4 text-lg font-bold tabular-nums">{tryout.questionIds.length} soal, {tryout.durationMin} menit</p>
          <p className="tabular-nums">{compositionOf(tryout)}</p>
          <div className="mb-5 mt-4"><TryoutState session={sessions.get(tryout.id)} best={best.get(tryout.id)} /></div>
          {actions(pkg, tryout, true)}
        </section>
      ))}
      <section>
        <h2 className="text-2xl font-bold">Try out per subtes</h2>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {single.map(({ pkg, tryout }) => {
            const subtest = pkg.subtests[0]
            return (
              <li key={pkg.id} className={`flex flex-col rounded-3xl p-6 ${subtestStyle[subtest].soft}`}>
                <h3 className={`text-3xl font-bold ${subtestStyle[subtest].ink}`}>{subtest}</h3>
                <p className="font-semibold">{SUBTESTS[subtest].name}</p>
                <p className="mt-2">{pkg.description}</p>
                <p className="mt-4 font-bold tabular-nums">{tryout.questionIds.length} soal, {tryout.durationMin} menit</p>
                <div className="mb-5 mt-1"><TryoutState session={sessions.get(tryout.id)} best={best.get(tryout.id)} /></div>
                <div className="mt-auto">{actions(pkg, tryout)}</div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
