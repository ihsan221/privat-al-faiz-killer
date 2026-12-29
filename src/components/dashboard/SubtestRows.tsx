import { SUBTESTS, type SubtestScore } from '../../lib/scoring'
import { ThresholdMeter } from '../ui/ThresholdMeter'

/** Skor tiap subtes terhadap batasnya, satu baris per subtes. */
export function SubtestRows({ scores, detailed = false }: { scores: SubtestScore[]; detailed?: boolean }) {
  return (
    <ul className="space-y-3.5">
      {scores.map((s) => {
        const gap = s.score - s.threshold
        return (
          <li key={s.subtest}>
            <p className="flex items-baseline gap-2">
              <span className="font-bold">{s.subtest}</span>
              <span className="truncate text-sm text-slate-600">{SUBTESTS[s.subtest].name}</span>
              <span className="ml-auto text-xl font-bold tabular-nums">{s.score}</span>
            </p>
            <ThresholdMeter
              subtest={s.subtest}
              value={s.score}
              threshold={s.threshold}
              max={s.max}
              label={`${SUBTESTS[s.subtest].name} ${s.score}, ambang batas ${s.threshold}`}
            />
            <p className="flex justify-between gap-3 text-sm text-slate-600">
              <span>Batas {s.threshold}, <span className={`font-semibold ${gap < 0 ? 'text-rose-800' : 'text-emerald-800'}`}>{gap < 0 ? `kurang ${-gap}` : `lebih ${gap}`}</span></span>
              {detailed && <span>{s.subtest === 'TKP' ? `${s.points} dari ${s.total * 5} poin` : `${s.correct} dari ${s.total} benar`}</span>}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
