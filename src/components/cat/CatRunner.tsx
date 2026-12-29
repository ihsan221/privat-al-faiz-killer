import { Eraser } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useCatSession } from '../../hooks/useCatSession'
import { OPTION_KEYS, SUBTEST_ORDER, TARGET_SECONDS } from '../../lib/scoring'
import type { Attempt, CatSession, OptionKey, Question, Tryout } from '../../types'
import { FigureView } from '../question/FigureView'
import { OptionList } from '../question/OptionList'
import { MapLegend, QuestionMap, type MapCell } from '../question/QuestionMap'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { CatBottomBar } from './CatBottomBar'
import { CatTopBar, type SubtestProgress } from './CatTopBar'
import { FinishDialog } from './FinishDialog'

interface Props {
  tryout: Tryout
  questions: Question[]
  initialSession: CatSession
  onSubmitted: (attempt: Attempt) => void
}

const legend = [
  { tone: 'answered', label: 'Terjawab' },
  { tone: 'doubtful', label: 'Ragu-ragu' },
  { tone: 'doubtful-empty', label: 'Ragu-ragu, masih kosong' },
  { tone: 'empty', label: 'Belum dijawab' },
] as const

/** Jatah waktu untuk soal yang masih kosong, dibandingkan dengan jatah ujian. */
function Pace({ remainingSec, empty }: { remainingSec: number; empty: number }) {
  if (!empty) return <p className="mt-1 text-slate-600">Semua soal sudah dijawab.</p>
  const seconds = Math.floor(remainingSec / empty)
  const slow = seconds < TARGET_SECONDS
  return (
    <p className={`mt-1 ${slow ? 'font-semibold text-rose-800' : 'text-slate-600'}`}>
      {seconds} detik untuk tiap soal kosong{slow && ', percepat'}
    </p>
  )
}

export function CatRunner({ tryout, questions, initialSession, onSubmitted }: Props) {
  const { session, goTo, answer, clearAnswer, toggleDoubtful, submit, submitState, dismissSubmit } = useCatSession(
    initialSession, initialSession.questionIds, onSubmitted,
  )
  const [finishOpen, setFinishOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)

  const { currentIndex, answers, doubtful } = session
  const question = questions[currentIndex]
  const selected = answers[question.id]
  const answeredCount = questions.filter((q) => answers[q.id]).length

  const subtests = useMemo<SubtestProgress[]>(
    () =>
      SUBTEST_ORDER.flatMap((subtest) => {
        const group = questions.filter((q) => q.subtest === subtest)
        if (!group.length) return []
        return [{
          subtest,
          firstIndex: questions.indexOf(group[0]),
          total: group.length,
          answered: group.filter((q) => answers[q.id]).length,
        }]
      }),
    [questions, answers],
  )

  const cells = questions.map<MapCell>((q, i) => {
    const tone = doubtful.includes(q.id) ? (answers[q.id] ? 'doubtful' : 'doubtful-empty') : answers[q.id] ? 'answered' : 'empty'
    const label = { doubtful: 'ragu-ragu', 'doubtful-empty': 'ragu-ragu dan masih kosong', answered: 'terjawab', empty: 'belum dijawab' }[tone]
    return { id: q.id, number: i + 1, tone, label }
  })

  // Pintasan: A–E menjawab, panah kiri dan kanan berpindah soal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finishOpen || mapOpen || e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key.toUpperCase() as OptionKey
      if (OPTION_KEYS.includes(key)) answer(key)
      else if (e.key === 'ArrowRight') goTo(currentIndex + 1)
      else if (e.key === 'ArrowLeft') goTo(currentIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answer, goTo, currentIndex, finishOpen, mapOpen])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentIndex])

  return (
    <div className="flex min-h-screen flex-col">
      <CatTopBar
        title={tryout.title}
        remainingSec={session.remainingSec}
        subtests={subtests}
        active={question.subtest}
        onJump={goTo}
      />

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_19rem]">
        <main className="panel p-5 sm:p-8">
          <div className="flex min-h-10 items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">
              Soal {currentIndex + 1} <span className="text-lg font-medium text-slate-600">dari {questions.length}</span>
            </h2>
            <Button variant="ghost" disabled={!selected} onClick={clearAnswer} className="!px-3">
              <Eraser size={16} aria-hidden />
              <span>Bersihkan<span className="sr-only sm:not-sr-only"> jawaban</span></span>
            </Button>
          </div>
          <p className="mb-6 mt-3 max-w-prose whitespace-pre-line text-lg leading-relaxed">{question.stem}</p>
          {question.figure && <FigureView figure={question.figure} />}
          <OptionList question={question} selected={selected} onSelect={answer} />
          <p className="mt-5 hidden text-sm text-slate-600 lg:block">
            Pintasan keyboard: A sampai E untuk menjawab, panah kiri dan kanan untuk berpindah.
          </p>
        </main>

        <aside className="panel sticky top-[8.25rem] hidden p-5 lg:block">
          <h2 className="text-xl font-bold">Navigasi soal</h2>
          <Pace remainingSec={session.remainingSec} empty={questions.length - answeredCount} />
          <div className="-mx-2 mt-3 max-h-[calc(100vh-32rem)] min-h-40 overflow-y-auto p-2">
            <QuestionMap cells={cells} currentIndex={currentIndex} onSelect={goTo} />
          </div>
          <div className="mt-5"><MapLegend items={[...legend]} /></div>
        </aside>
      </div>

      <CatBottomBar
        title={tryout.title}
        answered={answeredCount}
        total={questions.length}
        currentIndex={currentIndex}
        isDoubtful={doubtful.includes(question.id)}
        onGo={goTo}
        onToggleDoubtful={toggleDoubtful}
        onOpenMap={() => setMapOpen(true)}
        onFinish={() => setFinishOpen(true)}
      />

      <Dialog open={mapOpen} onClose={() => setMapOpen(false)} title="Navigasi soal" placement="bottom">
        <div className="mt-1">
          <Pace remainingSec={session.remainingSec} empty={questions.length - answeredCount} />
          <div className="h-3" />
          <QuestionMap
            cells={cells}
            currentIndex={currentIndex}
            onSelect={(i) => {
              goTo(i)
              setMapOpen(false)
            }}
          />
          <div className="mt-5"><MapLegend items={[...legend]} /></div>
        </div>
      </Dialog>

      <FinishDialog
        open={finishOpen}
        answered={answeredCount}
        doubtful={doubtful.length}
        empty={questions.length - answeredCount}
        onClose={() => setFinishOpen(false)}
        onConfirm={() => {
          setFinishOpen(false)
          void submit()
        }}
      />

      <Dialog open={submitState !== 'idle'} onClose={dismissSubmit} title={submitState === 'failed' ? 'Hasil belum terkirim' : 'Mengirim jawaban'}>
        <p className="mt-2 text-slate-600">
          {submitState === 'failed'
            ? 'Jawabanmu aman di browser ini. Periksa koneksi, lalu kirim lagi.'
            : 'Tunggu sebentar, hasilmu sedang disimpan.'}
        </p>
        {submitState === 'failed' && (
          <div className="mt-5 flex justify-end">
            <Button onClick={() => void submit()}>Kirim lagi</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
