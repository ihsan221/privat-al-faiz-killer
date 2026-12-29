import { m } from 'framer-motion'
import { OFFICIAL_QUESTION_COUNT, SUBTESTS, type ScoreSummary } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { CountUp, EASE_OUT } from '../home/HomeMotion'
import { SubtestIcon } from '../ui/SubtestIcon'

/** Satu kartu per subtes dengan garis ambang batas. */
export function ScoreBreakdown({ score, questionCount }: { score: ScoreSummary; questionCount: number }) {
  return (
    <section aria-label="Skor per subtes">
      <ul className={`grid gap-4 ${score.subtests.length > 1 ? 'md:grid-cols-3' : ''}`}>
        {score.subtests.map((s, i) => {
          const gap = s.score - s.threshold
          const style = subtestStyle[s.subtest]
          return (
            <m.li key={s.subtest} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.15, duration: 0.5, ease: EASE_OUT }} className="panel p-5">
              <h2 className={`flex items-center gap-2 text-lg font-bold leading-tight ${style.ink}`}><SubtestIcon subtest={s.subtest} size={24} />{SUBTESTS[s.subtest].name}</h2>
              <p className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-display text-6xl font-bold leading-none"><CountUp to={s.score} /></span>
                <span className={`rounded-full px-3 py-1 font-bold ${s.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>{s.passed ? `Lewat ${gap}` : `Kurang ${-gap}`}</span>
              </p>
              <div role="img" aria-label={`${s.score} dari ${s.max}, ambang batas ${s.threshold}`} className="relative mt-4">
                <div className={`h-5 overflow-hidden rounded-full ${style.soft}`}>
                  <m.div initial={{ x: '-100%' }} animate={{ x: `${(s.score / s.max) * 100 - 100}%` }} transition={{ delay: 0.5 + i * 0.15, duration: 1, ease: EASE_OUT }} className={`h-full rounded-full ${style.fill}`} />
                </div>
                <span className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full bg-blue-950" style={{ left: `${(s.threshold / s.max) * 100}%` }} />
              </div>
              <p className="mt-3 flex justify-between text-sm text-slate-600">
                <span>Batas {s.threshold} dari {s.max}</span>
                <span>{s.subtest === 'TKP' ? `${s.points} dari ${s.total * 5} poin` : `${s.correct} dari ${s.total} benar`}</span>
              </p>
            </m.li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-slate-600">
        {questionCount === OFFICIAL_QUESTION_COUNT
          ? 'Jumlah soal sama dengan SKD asli, jadi skor dihitung langsung tanpa penyetaraan.'
          : `Skor ini perkiraan: ${questionCount} soal disetarakan ke skala SKD asli yang berisi ${OFFICIAL_QUESTION_COUNT} soal.`}
      </p>
    </section>
  )
}
