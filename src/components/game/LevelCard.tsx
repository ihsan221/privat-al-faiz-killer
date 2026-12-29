import { RANKS, type GameData } from '../../lib/game'
import { Kancil } from './Kancil'
import { LevelGoals } from './LevelGoals'

/** Level sekarang, syarat level berikutnya, dan daftar semua level. */
export function LevelCard({ game }: { game: GameData }) {
  const { rank } = game
  return (
    <section className="rounded-3xl bg-blue-700 p-5 text-white shadow-[0_6px_0_#0a4350]">
      <div className="flex items-center gap-4">
        <span className="shrink-0 rounded-3xl bg-sun px-2 pt-2 shadow-[0_5px_0_#c98f00]"><Kancil level={rank.index} className="w-20" /></span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Level {rank.index + 1} dari {RANKS.length}</p>
          <h2 className="text-3xl font-bold leading-tight">{rank.title}</h2>
          <p className="mt-0.5 leading-snug">{rank.quip}</p>
        </div>
      </div>
      <div className="mt-5"><LevelGoals rank={rank} fill="bg-sun" /></div>
      <details className="mt-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">Lihat semua level</summary>
        <ol className="mt-1 space-y-1">
          {RANKS.map((r, i) => (
            <li key={r.title} aria-current={i === rank.index ? 'step' : undefined} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${i === rank.index ? 'bg-white font-bold text-blue-950' : ''}`}>
              <Kancil level={i} className="w-10 shrink-0" />
              <span className="flex-1">{r.title}</span>
              <span className="text-right text-sm tabular-nums">{i ? <>{r.xp} XP<br />rata-rata {r.average}</> : 'Mulai di sini'}</span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  )
}
