import { LogOut } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { DrillRunner } from '../components/drill/DrillRunner'
import { HomeMotion } from '../components/home/HomeMotion'
import { Page } from '../components/layout/Page'
import { ButtonLink } from '../components/ui/Button'
import { LoadFailed } from '../components/ui/LoadFailed'
import { Message } from '../components/ui/Message'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getQuestionStatus } from '../lib/analytics'
import { inBank } from '../lib/bank'
import { filterQuestions, parseQuestionFilter } from '../lib/filters'
import { isCorrect, pickQuestions } from '../lib/scoring'
import { repository } from '../services'
import type { Question } from '../types'

/** Sumber soal ditentukan URL: ?paket=, ?hasil=, atau filter bank soal. */
async function loadDrill(params: URLSearchParams) {
  const [{ questions, tryouts }, user] = await Promise.all([repository.getCatalog(), repository.getUserData()])
  const result = (title: string, items: Question[]) => ({ title, questions: items, user, bank: questions })

  const packageId = params.get('paket')
  if (packageId !== null) {
    const tryout = tryouts.find((t) => t.id === packageId)
    return result(tryout ? `Drill ${tryout.title}` : 'Drill', pickQuestions(questions, tryout?.questionIds ?? []))
  }
  const attemptId = params.get('hasil')
  if (attemptId !== null) {
    const attempt = user.attempts.find((a) => a.id === attemptId)
    const items = attempt ? pickQuestions(questions, attempt.questionIds) : []
    return result('Drill soal yang belum tepat', items.filter((q) => !isCorrect(q, attempt?.answers[q.id])))
  }
  const filter = parseQuestionFilter(params)
  return result(
    filter.topic ? `Drill ${filter.topic}` : 'Drill bank soal',
    filterQuestions(questions.filter(inBank), filter, getQuestionStatus(user, questions), user.bookmarks),
  )
}

const ExitLink = () => (
  <ButtonLink to="/soal" variant="secondary">
    <LogOut size={17} aria-hidden className="rotate-180" />
    Keluar
  </ButtonLink>
)

export default function DrillPage() {
  useDocumentTitle('Mode Drill')
  const [params] = useSearchParams()
  const { state, reload } = useAsync(() => loadDrill(params), params.toString())

  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  const { title, questions, user, bank } = state.data

  return (
    <Page title={title} aside={<ExitLink />}>
      {questions.length ? (
        <HomeMotion><DrillRunner questions={questions} initialBookmarks={user.bookmarks} user={user} bank={bank} /></HomeMotion>
      ) : (
        <Message
          title="Tidak ada soal untuk drill ini"
          action={<ButtonLink to="/soal">Buka bank soal</ButtonLink>}
        >
          Pilih soal lain dari bank soal.
        </Message>
      )}
    </Page>
  )
}
