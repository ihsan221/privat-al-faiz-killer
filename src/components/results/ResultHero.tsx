import { m } from 'framer-motion'
import type { ReactNode } from 'react'
import type { ScoreSummary } from '../../lib/scoring'
import { Kancil } from '../game/Kancil'
import { CountUp, EASE_OUT } from '../home/HomeMotion'
import { Confetti } from '../ui/Confetti'

/** Pembuka hasil: dirayakan jika lolos, diarahkan jika belum. */
export function ResultHero({ score, title, meta, delta, children }: { score: ScoreSummary; title: string; meta: string; delta?: number; children: ReactNode }) {
  const failed = score.subtests.filter((s) => !s.passed)
  const { passed } = score
  const nearest = [...failed].sort((a, b) => a.threshold - a.score - (b.threshold - b.score))[0]
  const headline = passed ? 'Tembus! Kamu lolos ambang batas' : failed.length === 1 ? `Tinggal ${nearest.subtest} yang belum tembus` : 'Belum tembus, tapi arahnya jelas'
  return (
    <section className={`relative overflow-hidden rounded-3xl ${passed ? 'bg-sun text-blue-950' : 'bg-blue-800 text-white'}`}>
      {passed && <Confetti pieces={36} spread={420} />}
      <div className="grid items-end gap-x-6 px-6 pt-7 sm:px-10 md:grid-cols-[1fr_17rem]">
        <div className="md:pb-9">
          <p className="font-semibold">{title}, {meta}</p>
          <h1 className="mt-2 max-w-xl text-4xl font-bold leading-[1.08] sm:text-5xl">{headline}</h1>
          <p className="mt-5 flex flex-wrap items-baseline gap-x-4">
            <span className="font-display text-8xl font-bold leading-none"><CountUp to={score.total} /></span>
            <span className="text-xl font-semibold">dari {score.max}</span>
            {delta !== undefined && delta !== 0 && <span className={`rounded-full px-3 py-1 font-bold ${passed ? 'bg-white/60' : 'bg-white/15'}`}>{delta > 0 ? 'naik' : 'turun'} {Math.abs(delta)} poin</span>}
          </p>
          <p className="mt-4 max-w-lg text-lg font-semibold">
            {passed ? 'Semua subtes di try out ini memenuhi batasnya.' : failed.map((s) => `${s.subtest} kurang ${s.threshold - s.score} poin.`).join(' ')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">{children}</div>
        </div>
        <m.div initial={{ y: 120 }} animate={passed ? { y: [120, -14, 0] } : { y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT }} className="justify-self-center">
          <Kancil mood={passed ? 'sorak' : 'mikir'} className="mt-4 w-48 md:w-64" />
        </m.div>
      </div>
    </section>
  )
}
