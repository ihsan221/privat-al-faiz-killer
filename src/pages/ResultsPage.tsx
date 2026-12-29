import { Kancil } from '../components/game/Kancil'
import { Page } from '../components/layout/Page'
import { AttemptList } from '../components/results/AttemptList'
import { TimePattern } from '../components/results/TimePattern'
import { ButtonLink } from '../components/ui/Button'
import { LoadFailed } from '../components/ui/LoadFailed'
import { Message } from '../components/ui/Message'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppData } from '../hooks/useAppData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { buildDashboard } from '../lib/analytics'

export default function ResultsPage() {
  useDocumentTitle('Hasil')
  const { state, reload } = useAppData()
  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  const { catalog, user } = state.data
  const { scored, full, best } = buildDashboard(user, catalog.questions)
  const passed = full.filter((s) => s.score.passed).length

  return (
    <Page title="Hasil" intro="Buka salah satu untuk melihat pembahasan tiap soal.">
      {scored.length ? (
        <div className="space-y-5">
          {full.length > 0 && (
            <section className="flex items-end gap-6 overflow-hidden rounded-3xl bg-sun px-6 pt-5 sm:px-9">
              <div className="flex-1 pb-6">
                <h2 className="text-2xl font-bold">Rekormu</h2>
                <p className="font-display text-7xl font-bold leading-none tabular-nums">{best}<span className="text-xl"> dari 550</span></p>
                <p className="mt-2 text-lg font-semibold">{passed} dari {full.length} try out lengkap menembus ambang batas.</p>
              </div>
              <Kancil mood={passed ? 'sorak' : 'senang'} className="w-28 shrink-0 sm:w-44" />
            </section>
          )}
          <AttemptList attempts={scored} />
          <TimePattern attempts={user.attempts} questions={catalog.questions} />
        </div>
      ) : (
        <Message title="Belum ada hasil" action={<ButtonLink to="/packages">Pilih try out</ButtonLink>}>
          Selesaikan satu try out, lalu skor dan pembahasannya muncul di sini.
        </Message>
      )}
    </Page>
  )
}
