import { useEffect, useRef } from 'react'

export type CellTone = 'empty' | 'answered' | 'doubtful' | 'doubtful-empty' | 'correct' | 'wrong'

const tones: Record<CellTone, string> = {
  empty: 'border-blue-300 bg-white text-blue-900',
  answered: 'border-pencil bg-pencil text-white',
  doubtful: 'border-sun-deep bg-sun text-blue-950',
  'doubtful-empty': 'border-2 border-dashed border-amber-700 bg-white text-amber-900',
  correct: 'border-emerald-600 bg-emerald-50 text-emerald-900',
  wrong: 'border-rose-500 bg-rose-50 text-rose-900',
}

export interface MapCell {
  id: string
  number: number
  tone: CellTone
  label: string
}

/** Peta nomor soal, seperti lembar jawaban CAT. */
export function QuestionMap({
  cells, currentIndex, onSelect,
}: { cells: MapCell[]; currentIndex?: number; onSelect: (index: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  // Jaga nomor aktif tetap terlihat, tanpa ikut menggulir halaman.
  useEffect(() => {
    const box = ref.current?.parentElement
    const cell = ref.current?.querySelector<HTMLElement>('[aria-current]')
    if (!box || !cell || box.scrollHeight <= box.clientHeight) return
    const offset = cell.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (offset < 8 || offset + cell.offsetHeight > box.clientHeight - 8) box.scrollTop += offset - box.clientHeight / 2
  }, [currentIndex])

  return (
    <div ref={ref} className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2">
      {cells.map((c) => {
        const current = c.number - 1 === currentIndex
        return (
          <button
            key={c.id}
            type="button"
            aria-label={`Soal ${c.number}, ${c.label}`}
            aria-current={current ? 'true' : undefined}
            onClick={() => onSelect(c.number - 1)}
            className={`h-11 rounded-lg border text-sm font-semibold transition-colors ${tones[c.tone]} ${
              current ? 'ring-2 ring-blue-500 ring-offset-2' : 'hover:border-slate-500'
            }`}
          >
            {c.number}
          </button>
        )
      })}
    </div>
  )
}

export function MapLegend({ items }: { items: { tone: CellTone; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-600">
      {items.map((i) => (
        <li key={i.tone} className="flex items-center gap-2">
          <span aria-hidden className={`h-3.5 w-3.5 rounded border ${tones[i.tone]}`} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
