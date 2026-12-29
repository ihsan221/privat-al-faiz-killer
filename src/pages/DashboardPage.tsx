import { useAccount } from '../components/auth/account'
import { ActivityPanel } from '../components/dashboard/ActivityPanel'
import { ImportBanner } from '../components/dashboard/ImportBanner'
import { LatestScore } from '../components/dashboard/LatestScore'
import { SessionRow } from '../components/dashboard/SessionRow'
import { TopicMap } from '../components/dashboard/TopicMap'
import { TrendPanel } from '../components/dashboard/TrendPanel'
import { DailyQuests } from '../components/game/DailyQuests'
import { Kancil } from '../components/game/Kancil'
import { LevelCard } from '../components/game/LevelCard'
import { Medals } from '../components/game/Medals'
import { QuestPath } from '../components/game/QuestPath'
import { ButtonLink } from '../components/ui/Button'
import { LoadFailed } from '../components/ui/LoadFailed'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppData } from '../hooks/useAppData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { buildDashboard, type ScoredAttempt } from '../lib/analytics'
import { buildGame, DAILY_GOAL } from '../lib/game'

function summaryFor(latest?: ScoredAttempt) {
  if (!latest) return 'Ukur dulu kemampuanmu dengan satu try out.'
  const failed = latest.score.subtests.filter((s) => !s.passed)
  if (!failed.length) return 'Kamu lolos ambang batas di ketiga subtes.'
  return `${failed.map((s) => `${s.subtest} kurang ${s.threshold - s.score} poin`).join(', ')} untuk lolos.`
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { name } = useAccount()
  const { state, reload } = useAppData()
  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />

  const { catalog, user } = state.data
  const data = buildDashboard(user, catalog.questions)

  const game = buildGame(user, catalog.questions)
  const target = data.weakest[0]
  const wrong = data.status.everWrong.size

  return (
    <div className="wrap pb-14 pt-6">
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-sun px-6 pt-6 sm:px-9">
          <div className="flex flex-col gap-x-8 sm:flex-row sm:items-end">
            <div className="flex-1 sm:pb-8">
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Halo, {name}!</h1>
              <p className="mt-1.5 max-w-lg text-lg font-semibold">
                {game.today >= DAILY_GOAL ? `Target harian tercapai, ${game.today} XP hari ini.` : `${DAILY_GOAL - game.today} XP lagi untuk target hari ini.`} {summaryFor(data.latest)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink to={target ? `/drill?topik=${encodeURIComponent(target.topic)}` : '/drill?status=belum'} className="!px-6 !py-3 !text-lg">{target ? `Latih ${target.topic}` : 'Mulai latihan'}</ButtonLink>
                {wrong > 0 && <ButtonLink to="/drill?status=salah" variant="secondary" className="!px-6 !py-3 !text-lg">Balas {wrong} soal yang salah</ButtonLink>}
              </div>
            </div>
            <Kancil level={game.rank.index} mood={game.today >= DAILY_GOAL ? 'sorak' : 'senang'} className="mt-4 w-36 self-center sm:mt-0 sm:w-48 sm:self-end" />
          </div>
        </section>
        <ImportBanner onImported={reload} />
        <SessionRow sessions={user.sessions} catalog={catalog} />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <aside aria-label="Level dan misi" className="grid gap-5 lg:order-last">
            <LevelCard game={game} />
            <DailyQuests game={game} />
            <LatestScore data={data} />
          </aside>
          <QuestPath data={data} />
        </div>
        <Medals medals={game.medals} />
        <div>
          <h2 className="mb-4 text-3xl font-bold">Perkembanganmu</h2>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <TrendPanel data={data} />
            <ActivityPanel streak={data.streak} daily={data.daily} />
          </div>
        </div>
        <TopicMap data={data} />
      </div>
    </div>
  )
}
