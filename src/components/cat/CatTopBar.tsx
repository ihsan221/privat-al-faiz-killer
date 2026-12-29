import { LogOut, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatClock } from '../../lib/format'
import { SUBTESTS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import type { SubtestId } from '../../types'

export interface SubtestProgress {
  subtest: SubtestId
  firstIndex: number
  total: number
  answered: number
}

interface Props {
  title: string
  remainingSec: number
  subtests: SubtestProgress[]
  active: SubtestId
  onJump: (index: number) => void
}

export function CatTopBar({
  title, remainingSec, subtests, active, onJump,
}: Props) {
  const urgent = remainingSec <= 300
  return (
    <header className="sticky top-0 z-20 border-b-[1.5px] border-blue-500 bg-canvas">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <Link
          to="/packages"
          title="Keluar. Jawaban dan sisa waktu tersimpan."
          className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
        >
          <LogOut size={18} aria-hidden className="rotate-180" />
          <span className="sr-only sm:not-sr-only">Keluar</span>
        </Link>
        <h1 className="hidden truncate text-xl font-bold md:block">{title}</h1>
        <div
          role="timer"
          aria-label={`Sisa waktu ${formatClock(remainingSec)}`}
          className={`ml-auto flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-display text-xl font-bold tabular-nums sm:text-2xl sm:px-3 ${
            urgent ? 'bg-rose-100 text-rose-800' : ''
          }`}
        >
          <Timer size={18} aria-hidden />
          {formatClock(remainingSec)}
        </div>
      </div>
      <nav aria-label="Subtes" className="mx-auto flex max-w-7xl px-3 sm:px-6">
        {subtests.map((s) => {
          const isActive = s.subtest === active
          return (
            <button
              key={s.subtest}
              type="button"
              title={SUBTESTS[s.subtest].name}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => onJump(s.firstIndex)}
              className={`min-h-11 flex-1 border-b-4 px-2 pt-1 text-sm font-semibold sm:flex-none sm:px-6 ${
                isActive ? `border-pencil ${subtestStyle[s.subtest].block}` : 'border-transparent text-blue-900 hover:bg-blue-50'
              }`}
            >
              {s.subtest} <span className="font-normal tabular-nums">{s.answered}/{s.total}</span>
            </button>
          )
        })}
      </nav>
    </header>
  )
}
