import { useParams } from 'react-router-dom'
import { RewardPanel } from '../components/game/RewardPanel'
import { HomeMotion } from '../components/home/HomeMotion'
import { ResultHero } from '../components/results/ResultHero'
import type { ReviewRow } from '../components/results/ReviewItem'
import { ReviewList } from '../components/results/ReviewList'
import { ScoreBreakdown } from '../components/results/ScoreBreakdown'
import { ButtonLink } from '../components/ui/Button'
import { LoadFailed } from '../components/ui/LoadFailed'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate, formatDuration } from '../lib/format'
import { rewardForAttempt } from '../lib/game'
import { diagnose, isCorrect, pickQuestions, scoreAnswers, scoreAttempt } from '../lib/scoring'
import { repository } from '../services'
import { NotFoundPage } from './NotFoundPage'

export default function ResultPage() {
  useDocumentTitle('Hasil try out')
  const { id = '' } = useParams()
  const { state, reload } = useAsync(async () => {
    const [catalog, user, attempt] = await Promise.all([
      repository.getCatalog(), repository.getUserData(), repository.getAttempt(id),
    ])
    return { catalog, user, attempt }
  }, id)

  if (state.status === 'loading') return <PageSkeleton />
  if (state.status === 'error') return <LoadFailed onRetry={reload} />
  const { catalog, user, attempt } = state.data
  if (!attempt) return <NotFoundPage />

  const questions = pickQuestions(catalog.questions, attempt.questionIds)
  const score = scoreAnswers(questions, attempt.answers)
  const rows = questions.map<ReviewRow>((question, i) => {
    const answer = attempt.answers[question.id]
    const seconds = attempt.timeSpent[question.id] ?? 0
    return {
      number: i + 1, question, answer, seconds,
      diagnosis: diagnose(question, answer, seconds),
      doubtful: attempt.doubtful.includes(question.id),
    }
  })
  const missed = rows.filter((r) => !isCorrect(r.question, r.answer)).length

  // Dibandingkan dengan simulasi lengkap sebelumnya, karena skalanya sama.
  const previous = user.attempts
    .filter((a) => a.finishedAt < attempt.finishedAt)
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
    .map((a) => scoreAttempt(a, catalog.questions))
    .find((s) => s.isFull)

  return (
    <HomeMotion>
      <div className="wrap space-y-6 pb-14 pt-6">
        <ResultHero
          score={score}
          title={attempt.title}
          meta={`${formatDate(attempt.finishedAt)}, ${formatDuration(attempt.usedSec)}`}
          delta={score.isFull && previous ? score.total - previous.total : undefined}
        >
          {missed > 0 && <ButtonLink to={`/drill?hasil=${attempt.id}`} variant={score.passed ? 'primary' : 'marked'} className="!px-6 !py-3 !text-lg">Balas {missed} soal yang meleset</ButtonLink>}
          {catalog.tryouts.some((t) => t.id === attempt.tryoutId) && <ButtonLink to={`/tryout/${attempt.tryoutId}`} variant="secondary" className="!px-6 !py-3 !text-lg">Ulangi try out</ButtonLink>}
        </ResultHero>
        <ScoreBreakdown score={score} questionCount={questions.length} />
        <RewardPanel reward={rewardForAttempt(user, catalog.questions, attempt.id)} />
        <ReviewList key={attempt.id} rows={rows} initialBookmarks={user.bookmarks} />
      </div>
    </HomeMotion>
  )
}
