import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { QUEST_BONUS, type GameData } from '../../lib/game'
import { Bar } from './Bar'

export function DailyQuests({ game }: { game: GameData }) {
  const done = game.quests.filter((q) => q.done).length
  return (
    <section className="panel p-5">
      <h2 className="text-2xl font-bold">Misi hari ini</h2>
      <p className="text-slate-600">{done === 3 ? 'Semua beres. Misi baru datang besok.' : `Tiap misi selesai menambah ${QUEST_BONUS} XP.`}</p>
      <ul className="mt-3 space-y-1">
        {game.quests.map((q) => (
          <li key={q.title}>
            <Link to={q.to} className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-blue-50">
              <span aria-hidden className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${q.done ? 'bg-tiu text-white' : 'bg-sun-soft text-blue-950 ring-2 ring-inset ring-sun'}`}>
                {q.done ? <Check size={22} strokeWidth={3.5} /> : `+${QUEST_BONUS}`}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2 font-bold"><span>{q.title}</span><span className="tabular-nums text-slate-600">{q.value}/{q.goal}</span></span>
                <Bar className="mt-1 h-3" value={q.value} goal={q.goal} label={q.title} fill={q.done ? 'bg-tiu' : 'bg-sun-deep'} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
