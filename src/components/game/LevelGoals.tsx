import type { Rank } from '../../lib/game'
import { Bar } from './Bar'

/** Dua syarat naik level: rajin (XP) dan jago (rata-rata nilai). */
export function LevelGoals({ rank, fill, barClass = 'h-4' }: { rank: Rank; fill?: string; barClass?: string }) {
  const { next, xp, average } = rank
  if (!next) return <p className="font-semibold">Sudah mentok di level tertinggi. Ajarin dong, puh.</p>
  const goals = [
    { label: 'Rajin', value: xp, goal: next.xp, text: `${xp} dari ${next.xp} XP` },
    { label: 'Jago', value: average, goal: next.average, text: `rata-rata ${average} dari ${next.average}` },
  ]
  return (
    <div>
      <p className="font-bold">Syarat jadi {next.title}</p>
      <ul className="mt-2 space-y-3">
        {goals.map((g) => (
          <li key={g.label}>
            <p className="mb-1 flex justify-between gap-3 text-sm font-semibold tabular-nums">
              <span>{g.label}</span><span>{g.value >= g.goal ? 'Beres' : g.text}</span>
            </p>
            <Bar className={barClass} value={Math.min(g.value, g.goal)} goal={g.goal} label={`${g.label}, syarat jadi ${next.title}`} fill={fill} />
          </li>
        ))}
      </ul>
    </div>
  )
}
