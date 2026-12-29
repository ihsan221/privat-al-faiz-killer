import { m } from 'framer-motion'
import type { Reward } from '../../lib/game'
import { CountUp } from '../home/HomeMotion'
import { Kancil } from './Kancil'
import { LevelGoals } from './LevelGoals'
import { MedalFace } from './Medals'

/** XP yang didapat, level terbaru, dan lencana baru. Dipakai di dalam LazyMotion. */
export function RewardPanel({ reward }: { reward: Reward }) {
  const { gained, rank, step, medals } = reward
  return (
    <section aria-label="Hadiah" className="panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <p className="font-display text-5xl font-bold text-tkp-ink">+<CountUp to={gained} /> XP</p>
        <div className="flex min-w-[15rem] flex-1 items-center gap-4">
          <m.span initial={{ rotate: 0 }} animate={step > 0 ? { rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.25, 1.25, 1.15, 1.1, 1] } : {}} transition={{ delay: 0.6, duration: 0.9 }} className="shrink-0">
            <Kancil level={rank.index} mood={step > 0 ? 'sorak' : step < 0 ? 'mikir' : 'senang'} className="w-24" />
          </m.span>
          <div>
            <p className="font-display text-2xl font-bold leading-tight">{step > 0 ? `Naik level jadi ${rank.title}!` : step < 0 ? `Yah, turun jadi ${rank.title}` : rank.title}</p>
            <p>{step < 0 ? 'Rata-rata nilaimu turun. Latihan lagi buat rebut levelnya.' : rank.quip}</p>
          </div>
        </div>
        <div className="min-w-[15rem] flex-1"><LevelGoals rank={rank} /></div>
      </div>
      {medals.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-4 border-t-2 border-hairline pt-6">
          {medals.map((b, i) => (
            <m.li key={b.id} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 + i * 0.25, type: 'spring', stiffness: 260, damping: 14 }} className="flex items-center gap-5 pl-2">
              <MedalFace medal={b} size="h-14 w-14" />
              <span><b className="block font-display text-lg">Lencana baru: {b.title}</b><span className="text-slate-600">{b.detail}</span></span>
            </m.li>
          ))}
        </ul>
      )}
    </section>
  )
}
