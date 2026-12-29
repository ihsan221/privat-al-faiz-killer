import { AnimatePresence, m } from 'framer-motion'
import { formatClock } from '../../lib/format'
import { OPTION_KEYS, pointsFor, SUBTEST_ORDER, SUBTESTS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import type { Question } from '../../types'
import { CountUp, EASE_OUT } from './HomeMotion'

/** Tiap soal punya dua langkah (tampil, terjawab), lalu satu langkah skor. */
export const stepsFor = (questions: Question[]) => questions.length * 2 + 1

const SAMPLE_SCORE = { TWK: 112, TIU: 87, TKP: 185 }
const CELLS = 30

/** Layar CAT yang mengerjakan dirinya sendiri. Hanya peragaan. */
export function LiveScreen({ questions, step }: { questions: Question[]; step: number }) {
  const index = Math.floor(step / 2)
  const question = questions[index]
  const picked = step % 2 === 1
  const done = 21 + index * 3 + (picked ? 1 : 0)
  return (
    <div className="overflow-hidden rounded-[14px] border-[7px] border-blue-950 bg-white text-blue-950 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)]">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5 text-sm sm:px-5">
        <span className="font-semibold">Full Try Out SKD</span>
        <span className="text-lg font-bold tabular-nums">{question ? formatClock(2412 - step * 19) : 'Selesai'}</span>
      </div>
      <div className="h-[19rem] sm:h-[20.5rem] xl:h-[24rem]">
        <AnimatePresence mode="wait" initial={false}>
          {question ? (
            <m.div
              key={question.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40, transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="grid h-full sm:grid-cols-[1fr_9.5rem] xl:grid-cols-[1fr_11rem]"
            >
              <div className="min-w-0 px-4 py-3.5 sm:px-5">
                <p className={`text-sm font-semibold ${subtestStyle[question.subtest].ink}`}>{question.subtest}, {question.topic}</p>
                <p className="mt-1 line-clamp-3 font-medium leading-snug xl:text-lg">{question.stem}</p>
                <ul className="mt-3 space-y-1 xl:space-y-2">
                  {OPTION_KEYS.map((key) => {
                    const on = picked && pointsFor(question, key) === 5
                    return (
                      <li key={key} className={`flex items-center gap-2.5 rounded-md px-1.5 py-1 text-sm transition-colors ${on ? 'bg-sun-soft font-semibold' : ''}`}>
                        <span className={`bubble relative h-6 w-6 text-xs ${on ? 'border-pencil' : ''}`}>
                          {key}
                          {on && <m.span initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1.1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }} className="bubble-on absolute -inset-px rounded-full" />}
                        </span>
                        <span className="truncate">{question.options[key]}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <div className="hidden border-l border-hairline p-3 sm:block">
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: CELLS }, (_, i) => (
                    <span key={i} className={`bubble h-5 w-5 !border text-[9px] transition-colors duration-300 ${i < done ? 'bubble-on' : ''} ${i === 4 || i === 16 ? '!bg-sun !text-blue-950 [background-image:none]' : ''}`}>{i + 1}</span>
                  ))}
                </div>
              </div>
            </m.div>
          ) : (
            <m.div key="skor" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="flex h-full flex-col px-5 py-4 sm:px-8">
              <p className="flex items-baseline justify-between">
                <span className="text-xl font-bold text-emerald-800">Lolos ambang batas</span>
                <span className="text-6xl font-bold leading-none"><CountUp to={384} /></span>
              </p>
              <ul className="mt-5 space-y-3.5">
                {SUBTEST_ORDER.map((id, i) => {
                  const { max, threshold, name } = SUBTESTS[id]
                  return (
                    <li key={id}>
                      <p className="flex justify-between text-sm"><span><b>{id}</b> {name}</span><b className="text-base tabular-nums">{SAMPLE_SCORE[id]}</b></p>
                      <div className={`relative mt-0.5 h-3 ${subtestStyle[id].soft}`}>
                        <m.div initial={{ scaleX: 0 }} animate={{ scaleX: SAMPLE_SCORE[id] / max }} transition={{ duration: 0.9, delay: 0.15 + i * 0.15, ease: EASE_OUT }} className={`h-full origin-left ${subtestStyle[id].fill}`} />
                        <span className="absolute -bottom-1 -top-1 w-0.5 bg-blue-950" style={{ left: `${(threshold / max) * 100}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
