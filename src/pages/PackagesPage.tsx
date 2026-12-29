import { LatestScore } from '../components/dashboard/LatestScore'
import { TodayPlan } from '../components/dashboard/TodayPlan'
import { Page } from '../components/layout/Page'
import { PackageList } from '../components/packages/PackageList'
import { LoadFailed } from '../components/ui/LoadFailed'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppData } from '../hooks/useAppData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { buildDashboard } from '../lib/analytics'
import { inBank } from '../lib/bank'

export default function PackagesPage() {
  useDocumentTitle('Try out')
  const { state, reload } = useAppData()
  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  const { catalog, user } = state.data
  const data = buildDashboard(user, catalog.questions)

  return (
    <Page title="Try out" intro="Kerjakan SKD lengkap, atau satu subtes saja.">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <PackageList catalog={catalog} user={user} />
        <aside aria-label="Ringkasan progres" className="grid gap-4">
          <LatestScore data={data} />
          <TodayPlan data={data} questionCount={catalog.questions.filter(inBank).length} />
        </aside>
      </div>
    </Page>
  )
}
