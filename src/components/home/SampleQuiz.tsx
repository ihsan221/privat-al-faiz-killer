import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isCorrect } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { verdictFor } from '../../lib/verdict'
import type { Answers, OptionKey, Question } from '../../types'
import { OptionList } from '../question/OptionList'
import { Button, ButtonLink } from '../ui/Button'
import { AutoHeight, EASE_OUT } from './HomeMotion'

/** Satu langkah kuis: yang lama keluar ke kiri, yang baru masuk dari kanan. */
function Step({ children }: { children: ReactNode }) {
  return (
    <m.div
      initial={{ opacity: 0, x: 48 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE_OUT } }}
      exit={{ opacity: 0, x: -48, transition: { duration: 0.15, ease: 'easeIn' } }}
    >
      {children}
    </m.div>
  )
}

/** Judul langkah. Fokus dipindah ke sini saat langkahnya berganti. */
function StepHeading({ focus, className, children }: { focus: boolean; className: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!focus) return
    ref.current?.focus({ preventScroll: true })
    // Di layar kecil judulnya bisa berada di atas layar; kalau sudah terlihat, halaman tidak bergeser.
    ref.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
    // Hanya saat langkah pertama kali muncul.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <h2 ref={ref} tabIndex={-1} className={`scroll-mt-20 outline-none ${className}`}>{children}</h2>
}

interface SampleQuizProps {
  questions: Question[]
  answers: Answers
  onAnswers: (next: Answers) => void
}

/** Contoh soal yang bisa langsung dijawab. Jawabannya tidak disimpan. */
export function SampleQuiz({ questions, answers, onAnswers }: SampleQuizProps) {
  const [index, setIndex] = useState(0)
  // Saat halaman baru dibuka, fokus tidak direbut.
  const [moved, setMoved] = useState(false)

  const go = (to: number) => {
    setMoved(true)
    setIndex(to)
  }
  const question = questions[index]

  return (
    <AutoHeight>
      <AnimatePresence mode="wait" initial={false}>
        <Step key={index}>
          {question ? (
            <QuizQuestion
              question={question}
              position={index + 1}
              total={questions.length}
              selected={answers[question.id]}
              focus={moved}
              onSelect={(key) => onAnswers({ ...answers, [question.id]: key })}
              onNext={() => go(index + 1)}
            />
          ) : (
            <div className="px-1 py-1">
              <StepHeading focus={moved} className="text-4xl font-bold">
                {questions.filter((q) => isCorrect(q, answers[q.id])).length} dari {questions.length} tepat
              </StepHeading>
              <p className="mt-3 text-lg text-slate-600">
                Itu baru {questions.length} soal. Full try out memberi skor lengkap TWK, TIU, dan TKP terhadap ambang batas.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink to="/tryout/simulasi-penuh" className="!px-5 !text-base">Coba 110 soal</ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() => {
                    onAnswers({})
                    go(0)
                  }}
                >
                  <RotateCcw size={16} aria-hidden />
                  Ulangi contoh
                </Button>
              </div>
            </div>
          )}
        </Step>
      </AnimatePresence>
    </AutoHeight>
  )
}

interface QuizQuestionProps {
  question: Question
  position: number
  total: number
  selected?: OptionKey
  focus: boolean
  onSelect: (key: OptionKey) => void
  onNext: () => void
}

function QuizQuestion({ question, position, total, selected, focus, onSelect, onNext }: QuizQuestionProps) {
  const nextButton = useRef<HTMLButtonElement>(null)
  const verdict = selected && verdictFor(question, selected)

  return (
    <>
      <div className={`flex items-baseline justify-between gap-4 px-1`}>
        <p className={`font-semibold ${subtestStyle[question.subtest].ink}`}>{question.subtest}, {question.topic}</p>
        <p className="tabular-nums text-slate-600">Contoh {position} dari {total}</p>
      </div>
      <div className="px-1 pb-1 pt-3">
        <StepHeading focus={focus} className="mb-5 max-w-prose text-xl font-medium !font-sans leading-snug [text-wrap:pretty]">
          {question.stem}
        </StepHeading>
        <OptionList
          question={question}
          selected={selected}
          reveal={!!selected}
          onSelect={(key) => {
            onSelect(key)
            setTimeout(() => nextButton.current?.focus({ preventScroll: true }), 0)
          }}
        />
        <div aria-live="polite">
          {verdict && (
            <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="pt-5">
              <p className={`font-display text-xl font-bold ${verdict.correct ? 'text-emerald-800' : 'text-rose-800'}`}>{verdict.text}</p>
              <p className="mt-1.5 leading-relaxed text-slate-700">{question.explanation}</p>
              <Button ref={nextButton} onClick={onNext} className="mt-5">
                {position === total ? 'Lihat hasil' : 'Soal berikutnya'}
                <ArrowRight size={17} aria-hidden />
              </Button>
            </m.div>
          )}
        </div>
      </div>
    </>
  )
}
