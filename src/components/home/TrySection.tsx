import { m } from 'framer-motion'
import { useState } from 'react'
import type { Answers, Question } from '../../types'
import { isCorrect } from '../../lib/scoring'
import { Reveal } from './HomeMotion'
import { SampleQuiz } from './SampleQuiz'

/** Tiga soal asli yang bisa dijawab tanpa masuk. */
export function TrySection({ samples }: { samples: Question[] }) {
  const [answers, setAnswers] = useState<Answers>({})
  return (
    <section id="coba" className="overflow-hidden bg-[linear-gradient(160deg,#0b414e,#0a7788)] py-16 text-white lg:py-24">
      <div className="wrap grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
        <Reveal from="kiri" className="lg:sticky lg:top-32">
          <h2 className="text-4xl font-bold leading-[1.05] sm:text-6xl">Coba dulu, belum perlu masuk</h2>
          <p className="mt-5 max-w-md text-xl leading-relaxed text-white">Satu soal dari tiap subtes. Kunci dan pembahasannya langsung muncul.</p>
          <ul aria-hidden className="mt-8 flex gap-4">
            {samples.map((q, i) => {
              const answer = answers[q.id]
              return (
                <li key={q.id} className="relative grid h-16 w-16 place-items-center rounded-full border-[3px] border-white/50 text-2xl font-bold">
                  {i + 1}
                  {answer && <m.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }} className={`absolute -inset-[3px] grid place-items-center rounded-full ${isCorrect(q, answer) ? 'bg-sun text-blue-950' : 'bg-pencil text-white'}`}>{answer}</m.span>}
                </li>
              )
            })}
          </ul>
        </Reveal>
        <Reveal from="kanan" className="rounded-[22px] bg-white p-5 text-blue-950 shadow-[0_30px_70px_-25px_rgb(0_0_0/0.6)] sm:p-9">
          <SampleQuiz questions={samples} answers={answers} onAnswers={setAnswers} />
        </Reveal>
      </div>
    </section>
  )
}
