import { ChevronDown, CircleCheck, CircleX } from 'lucide-react'
import { useId, useState } from 'react'
import type { HistoryState } from '../../lib/filters'
import { OPTION_KEYS } from '../../lib/scoring'
import type { Question } from '../../types'
import { BookmarkButton } from '../question/BookmarkButton'
import { FigureView, GlyphBox } from '../question/FigureView'
import { Badge } from '../ui/Badge'
import { subtestStyle } from '../../lib/subtestStyle'

function HistoryBadge({ question, state }: { question: Question; state: HistoryState }) {
  if (state === 'tepat') return <Badge tone="emerald" Icon={CircleCheck}>Selalu tepat</Badge>
  // TKP tidak punya jawaban salah, hanya bobot yang kurang.
  return question.subtest === 'TKP'
    ? <Badge tone="amber" Icon={CircleX}>Pernah kurang tepat</Badge>
    : <Badge tone="rose" Icon={CircleX}>Pernah salah</Badge>
}

interface Props {
  question: Question
  /** Nomor tetap di bank soal, tidak berubah saat disaring. */
  number: number
  state: HistoryState
  tries?: { total: number; correct: number }
  marked: boolean
  onToggleMark: () => void
}

export function QuestionCard({ question: q, number, state, tries, marked, onToggleMark }: Props) {
  const [open, setOpen] = useState(false)
  const previewId = useId()

  return (
    <li className="px-4 py-3.5 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className={`grid h-7 min-w-7 place-items-center px-1.5 text-sm font-bold tabular-nums ${subtestStyle[q.subtest].block}`}>{number}</span>
        <span className={`font-semibold ${subtestStyle[q.subtest].ink}`}>{q.topic}<span className="sr-only">, {q.subtest}</span></span>
        {state !== 'belum' && <span className="sm:ml-auto"><HistoryBadge question={q} state={state} /></span>}
      </div>

      <div id={previewId} className="mt-2">
        <p className={`max-w-[72ch] leading-normal ${open ? 'whitespace-pre-line' : 'line-clamp-3'}`}>{q.stem}</p>
        {open && (
          <div className="mt-4">
            {q.figure && <FigureView figure={q.figure} />}
            <ul className="max-w-prose space-y-2">
              {OPTION_KEYS.map((key) => (
                <li key={key} className="flex gap-3 leading-relaxed text-slate-700">
                  <span className="w-4 shrink-0 font-semibold text-slate-500">{key}</span>
                  {q.optionFigures ? (
                    <GlyphBox glyphs={q.optionFigures[key]} label={q.options[key]} className="h-24 w-24 border-2 border-slate-800 bg-white" />
                  ) : (
                    q.options[key]
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-slate-600">Kunci dan pembahasan muncul setelah dijawab lewat drill.</p>
          </div>
        )}
      </div>

      <div className="mt-1 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={previewId}
          aria-label={`${open ? 'Tutup pratinjau' : 'Pratinjau'} soal ${number}`}
          onClick={() => setOpen(!open)}
          className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          {open ? 'Tutup' : 'Pratinjau'}
          <ChevronDown size={16} aria-hidden className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <span className="ml-auto whitespace-nowrap text-sm tabular-nums text-slate-600">
          {tries && `Tepat ${tries.correct} dari ${tries.total}`}
        </span>
        <BookmarkButton active={marked} onToggle={onToggleMark} />
      </div>
    </li>
  )
}
