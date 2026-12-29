import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CatRunner } from '../components/cat/CatRunner'
import { StartGate } from '../components/cat/StartGate'
import { ButtonLink } from '../components/ui/Button'
import { LoadFailed } from '../components/ui/LoadFailed'
import { Message } from '../components/ui/Message'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { pickQuestions } from '../lib/scoring'
import { repository } from '../services'
import type { Attempt } from '../types'

export default function TryoutPage() {
  useDocumentTitle('Simulasi CAT')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [startedId, setStartedId] = useState('')
  const { state, reload } = useAsync(async () => {
    const [catalog, session] = await Promise.all([repository.getCatalog(), repository.openSession(id)])
    const tryout = catalog.tryouts.find((t) => t.id === id)
    return tryout && session ? { tryout, session, questions: pickQuestions(catalog.questions, session.questionIds) } : null
  }, id)

  const onSubmitted = useCallback(
    (attempt: Attempt) => navigate(`/results/${attempt.id}`, { replace: true }),
    [navigate],
  )

  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  if (!state.data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Message as="h1" title="Try out tidak ditemukan" action={<ButtonLink to="/packages">Lihat semua try out</ButtonLink>} />
      </div>
    )
  }
  const { tryout, session, questions } = state.data
  // Sesi yang sudah ada jawabannya langsung dilanjutkan.
  if (startedId !== id && !Object.keys(session.answers).length) {
    return <StartGate key={id} tryout={tryout} session={session} onStart={() => setStartedId(id)} />
  }
  return (
    <div className="ruang-ujian">
      <CatRunner key={tryout.id} tryout={tryout} questions={questions} initialSession={session} onSubmitted={onSubmitted} />
    </div>
  )
}
