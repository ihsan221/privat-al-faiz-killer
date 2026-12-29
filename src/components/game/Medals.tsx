import { BookOpenCheck, CalendarHeart, Crosshair, DoorOpen, Flame, Gem, Layers, Mountain, PartyPopper, Trophy, type LucideIcon } from 'lucide-react'
import type { Medal } from '../../lib/game'
import { Bar } from './Bar'

const look: Record<string, [LucideIcon, string]> = {
  mulai: [DoorOpen, 'bg-blue-600 text-white'], lolos: [PartyPopper, 'bg-tiu text-white'], api3: [Flame, 'bg-tkp text-blue-950'],
  api7: [CalendarHeart, 'bg-rose-700 text-white'], jitu: [Crosshair, 'bg-twk text-white'], seratus: [Layers, 'bg-blue-800 text-white'],
  tuntas: [BookOpenCheck, 'bg-tiu-ink text-white'], maraton: [Mountain, 'bg-tkp-ink text-white'], empat: [Trophy, 'bg-sun text-blue-950'],
  api30: [Gem, 'bg-twk-ink text-white'],
}

export function MedalFace({ medal, size = 'h-20 w-20' }: { medal: Medal; size?: string }) {
  const [Icon, tone] = look[medal.id]
  return (
    <span aria-hidden className={`grid shrink-0 rotate-45 place-items-center rounded-[28%] ${size} ${medal.done ? `${tone} shadow-[3px_3px_0_rgb(18_48_58/0.25)]` : 'bg-slate-200 text-slate-500'}`}>
      <Icon size={30} strokeWidth={2.25} className="-rotate-45" />
    </span>
  )
}

export function Medals({ medals }: { medals: Medal[] }) {
  return (
    <section className="panel p-5 sm:p-7">
      <h2 className="text-2xl font-bold">Lencana <span className="text-lg text-slate-600">{medals.filter((b) => b.done).length} dari {medals.length}</span></h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {medals.map((b) => (
          <li key={b.id} className="flex flex-col items-center text-center">
            <span className="grid h-24 place-items-center"><MedalFace medal={b} size="h-16 w-16" /></span>
            <h3 className="mt-1 text-lg font-bold">{b.title}</h3>
            <p className="text-sm text-slate-600">{b.detail}</p>
            {b.done
              ? <p className="mt-1.5 text-sm font-bold text-emerald-800">Sudah diraih</p>
              : b.goal > 1 && <div className="mt-2 flex w-full max-w-[9rem] items-center gap-2 text-xs font-bold tabular-nums"><Bar className="h-2.5 flex-1" value={b.value} goal={b.goal} label={b.title} />{b.value}/{b.goal}</div>}
          </li>
        ))}
      </ul>
    </section>
  )
}
