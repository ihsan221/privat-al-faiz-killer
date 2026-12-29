import { m } from 'framer-motion'
import { ChevronRight, Flame, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useBookmarks } from '../../hooks/useBookmarks'
import { notifyProgress } from '../../hooks/useGame'
import { buildGame, compareGame, xpFor } from '../../lib/game'
import { isCorrect, OPTION_KEYS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { verdictFor } from '../../lib/verdict'
import { repository } from '../../services'
import type { Answers, DrillLog, OptionKey, Question, UserData } from '../../types'
import { Bar } from '../game/Bar'
import { Kancil } from '../game/Kancil'
import { RewardPanel } from '../game/RewardPanel'
import { BookmarkButton } from '../question/BookmarkButton'
import { Explanation } from '../question/Explanation'
import { FigureView } from '../question/FigureView'
import { OptionList } from '../question/OptionList'
import { MapLegend, QuestionMap, type CellTone } from '../question/QuestionMap'
import { Button, ButtonLink } from '../ui/Button'
import { Confetti } from '../ui/Confetti'

const toneLabel = { empty: 'belum dijawab', correct: 'tepat', wrong: 'belum tepat' } as Record<CellTone, string>

interface Props {
  questions: Question[]
  initialBookmarks: string[]
  /** Untuk menghitung kenaikan XP dan level di akhir sesi. */
  user: UserData
  bank: Question[]
}

export function DrillRunner({ questions, initialBookmarks, user, bank }: Props) {
  const [queue, setQueue] = useState(questions)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [unsaved, setUnsaved] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [logs, setLogs] = useState<DrillLog[]>([])
  /** Jumlah jawaban sebelum putaran ini, supaya hadiah tidak dihitung dua kali. */
  const [counted, setCounted] = useState(0)
  const { bookmarks, toggle } = useBookmarks(initialBookmarks)
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const explanation = useRef<HTMLDivElement>(null)

  const goTo = (to: number) => {
    setIndex(to)
    window.scrollTo(0, 0)
    setTimeout(() => heading.current?.focus({ preventScroll: true }), 0)
  }

  const restart = (items: Question[]) => {
    setQueue(items)
    setAnswers({})
    setCombo(0)
    setBestCombo(0)
    setCounted(logs.length)
    goTo(0)
  }

  const question = queue[index] as Question | undefined
  const selected = question && answers[question.id]

  const select = (key: OptionKey) => {
    if (!question || selected) return
    setAnswers({ ...answers, [question.id]: key })
    const streak = isCorrect(question, key) ? combo + 1 : 0
    setCombo(streak)
    setBestCombo(Math.max(bestCombo, streak))
    const log = { questionId: question.id, answer: key, at: new Date().toISOString() }
    setLogs([...logs, log])
    repository
      .logDrill(log)
      .then(notifyProgress)
      .catch(() => setUnsaved((n) => n + 1))
    setTimeout(() => {
      nextButton.current?.focus({ preventScroll: true })
      explanation.current?.scrollIntoView({ block: 'nearest' })
    }, 0)
  }

  // Pintasan sama seperti CAT: A sampai E untuk menjawab.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key.toUpperCase() as OptionKey
      if (OPTION_KEYS.includes(key)) select(key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!question) {
    const missed = queue.filter((q) => !isCorrect(q, answers[q.id]))
    const right = queue.filter((q) => isCorrect(q, answers[q.id])).length
    const played = queue.some((q) => answers[q.id])
    const at = (count: number) => buildGame({ ...user, drillLogs: [...user.drillLogs, ...logs.slice(0, count)] }, bank)
    const reward = compareGame(at(counted), at(logs.length))
    const good = right / queue.length >= 0.7
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <section className={`relative overflow-hidden rounded-3xl px-6 pt-8 text-center sm:px-10 ${good ? 'bg-sun' : 'bg-blue-100'}`}>
          {good && <Confetti pieces={30} spread={340} />}
          <h2 ref={heading} tabIndex={-1} className="text-4xl font-bold outline-none sm:text-5xl">
            {!played ? 'Belum ada yang dijawab' : !missed.length ? 'Sempurna!' : good ? 'Mantap, lanjutkan!' : 'Sudah mencoba, itu yang penting'}
          </h2>
          <p className="mt-2 text-xl font-semibold">{right} dari {queue.length} tepat{bestCombo > 1 && `, combo terpanjang ${bestCombo}`}</p>
          <Kancil mood={good ? 'sorak' : 'mikir'} className="mx-auto mt-4 w-48" />
        </section>
        {reward.gained > 0 && <RewardPanel reward={reward} />}
        {missed.length > 0 && <p className="text-center text-lg">Topik yang perlu diulang: <b>{[...new Set(missed.map((q) => q.topic))].join(', ')}</b></p>}
        <div className="flex flex-wrap justify-center gap-3">
          {missed.length > 0 && (
            <Button onClick={() => restart(missed)} className="!px-6 !py-3 !text-lg">
              <RotateCcw size={18} aria-hidden />
              Balas {missed.length} soal
            </Button>
          )}
          <ButtonLink to="/progres" variant={missed.length ? 'secondary' : 'primary'} className="!px-6 !py-3 !text-lg">Kembali ke peta</ButtonLink>
        </div>
      </div>
    )
  }

  const verdict = selected && verdictFor(question, selected)
  const answered = queue.filter((q) => answers[q.id])
  const right = answered.filter((q) => isCorrect(q, answers[q.id])).length
  const isLast = index === queue.length - 1
  const style = subtestStyle[question.subtest]

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <Bar className="h-5 flex-1" value={answered.length} goal={queue.length} label="Soal yang sudah dijawab" fill="bg-tiu" />
        <p className={`flex items-center gap-1 whitespace-nowrap font-display text-lg font-bold ${combo > 1 ? 'text-tkp-ink' : 'text-slate-600'}`}>
          <Flame size={24} aria-hidden className={combo > 1 ? 'fill-tkp text-tkp-ink' : 'fill-slate-200 text-slate-400'} />
          <m.span key={combo} initial={{ scale: combo > 1 ? 1.7 : 1 }} animate={{ scale: 1 }}>Combo {combo}</m.span>
        </p>
      </div>
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <section className="panel">
        <div className="p-5 sm:p-8">
          {unsaved > 0 && (
            <p role="status" className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
              {unsaved} jawaban belum tercatat di progresmu. Periksa koneksi internetmu.
            </p>
          )}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
                Soal {index + 1} <span className="text-lg font-medium text-slate-600">dari {queue.length}</span>
              </h2>
              <p className={`font-medium ${style.ink}`}>{question.subtest}, {question.topic}</p>
            </div>
            <BookmarkButton active={bookmarks.includes(question.id)} onToggle={() => void toggle(question.id)} />
          </div>
          <p className="mb-6 mt-4 max-w-prose whitespace-pre-line text-lg leading-relaxed">{question.stem}</p>
          {question.figure && <FigureView figure={question.figure} />}
          <OptionList question={question} selected={selected} reveal={!!selected} onSelect={select} />
          {selected && (
            <div ref={explanation} className="scroll-mb-40 lg:scroll-mb-24">
              <Explanation>{question.explanation}</Explanation>
            </div>
          )}
        </div>
        {/* Hasil dan tombol lanjut selalu terlihat, juga di layar kecil. */}
        <div className={`sticky bottom-16 z-10 transition-colors flex min-h-[5.5rem] items-center justify-between gap-4 border-t-2 border-hairline ${!verdict ? 'bg-white' : verdict.correct ? 'bg-emerald-100' : 'bg-rose-100'} px-5 py-3 sm:px-8 lg:bottom-0`}>
          <div className="flex items-center gap-3">
          {verdict && <m.span key={question.id} initial={{ y: 40, scale: 0.6 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}><Kancil mood={verdict.correct ? 'sorak' : 'mikir'} className="w-14" /></m.span>}
          <p aria-live="polite" className={`font-display text-lg font-bold leading-tight ${!verdict ? 'text-slate-600' : verdict.correct ? 'text-emerald-900' : 'text-rose-900'}`}>
            {verdict ? verdict.text : <span className="font-sans text-base font-normal">Pilih satu jawaban</span>}
            {selected && <span className="block font-sans text-base">+{xpFor(question, selected)} XP</span>}
          </p>
          </div>
          <Button ref={nextButton} variant={selected ? 'primary' : 'secondary'} onClick={() => goTo(index + 1)} className="shrink-0">
            {!selected ? 'Lewati' : isLast ? 'Lihat hasil' : 'Soal berikutnya'}
            <ChevronRight size={18} aria-hidden />
          </Button>
        </div>
      </section>

      <aside className="panel p-5 lg:sticky lg:top-20">
        <h2 className="text-xl font-bold">{answered.length ? `${right} dari ${answered.length} tepat` : 'Belum ada jawaban'}</h2>
        <div className="-mx-2 mt-2 max-h-[calc(100vh-20rem)] min-h-28 overflow-y-auto p-2">
          <QuestionMap
            currentIndex={index}
            onSelect={goTo}
            cells={queue.map((q, i) => {
              const tone: CellTone = !answers[q.id] ? 'empty' : isCorrect(q, answers[q.id]) ? 'correct' : 'wrong'
              return { id: q.id, number: i + 1, tone, label: toneLabel[tone] }
            })}
          />
        </div>
        <div className="mt-4">
          <MapLegend items={[{ tone: 'correct', label: 'Tepat' }, { tone: 'wrong', label: 'Belum tepat' }, { tone: 'empty', label: 'Belum dijawab' }]} />
        </div>
        <p className="mt-4 hidden text-sm text-slate-600 lg:block">Pintasan keyboard: A sampai E untuk menjawab, Enter untuk lanjut.</p>
      </aside>
    </div>
    </div>
  )
}
