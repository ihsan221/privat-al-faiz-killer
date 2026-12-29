import { useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/Page'
import { QuestionBank } from '../components/packages/QuestionBank'
import { LoadFailed } from '../components/ui/LoadFailed'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppData } from '../hooks/useAppData'
import { useBookmarks } from '../hooks/useBookmarks'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { inBank } from '../lib/bank'
import { parseQuestionFilter, questionFilterParams } from '../lib/filters'
import type { Catalog, UserData } from '../types'

export default function QuestionBankPage() {
  useDocumentTitle('Bank soal')
  const { state, reload } = useAppData()
  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  return <BankView {...state.data} />
}

function BankView({ catalog, user }: { catalog: Catalog; user: UserData }) {
  const [params, setParams] = useSearchParams()
  const bookmarks = useBookmarks(user.bookmarks)
  return (
    <Page title="Bank soal" intro="Saring soal yang ingin dilatih, lalu kerjakan sebagai drill.">
      <QuestionBank
        all={catalog.questions.filter(inBank)}
        user={user}
        bookmarks={bookmarks}
        filter={parseQuestionFilter(params)}
        onFilter={(filter) => setParams(questionFilterParams(filter), { replace: true })}
      />
    </Page>
  )
}
