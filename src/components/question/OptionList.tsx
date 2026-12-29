import { Check, X } from 'lucide-react'
import { bestOption, isCorrect, OPTION_KEYS } from '../../lib/scoring'
import { GlyphBox } from './FigureView'
import type { OptionKey, Question } from '../../types'

interface Props {
  question: Question
  selected?: OptionKey
  /** Tampilkan kunci dan bobot. */
  reveal?: boolean
  onSelect?: (key: OptionKey) => void
}

export function OptionList({ question, selected, reveal = false, onSelect }: Props) {
  const best = bestOption(question)
  const locked = reveal || !onSelect

  return (
    <div role="group" aria-label="Pilihan jawaban" className="space-y-2">
      {OPTION_KEYS.map((key) => {
        const isSelected = selected === key
        const isBest = reveal && key === best
        const isBad = reveal && isSelected && !isCorrect(question, key)
        const tone = isBest
          ? 'border-emerald-700 bg-emerald-50'
          : isBad
            ? 'border-rose-600 bg-rose-50'
            : isSelected
              ? 'border-pencil bg-white'
              : 'opsi-diam'
        const badge = isBest
          ? '!border-emerald-700 !bg-emerald-700 !text-white'
          : isBad
            ? '!border-rose-700 !bg-rose-700 !text-white'
            : isSelected
              ? 'bubble-on'
              : ''
        const notes = [isSelected && reveal && 'Jawabanmu', isBest && (question.subtest === 'TKP' ? 'Bobot terbaik' : 'Kunci')]
          .filter(Boolean)
          .join(', ')

        return (
          // Setelah terjawab tombol tetap bisa difokus supaya posisi keyboard tidak hilang.
          <button
            key={key}
            type="button"
            aria-pressed={isSelected}
            aria-disabled={locked}
            onClick={() => !locked && onSelect?.(key)}
            className={`flex min-h-12 w-full items-start gap-3.5 opsi px-3 py-2 text-left transition-colors ${tone} ${
              locked ? 'cursor-default' : 'hover:bg-blue-50'
            }`}
          >
            <span className={`bubble h-8 w-8 text-sm ${badge}`}>{key}</span>
            <span className="min-w-0 flex-1 pt-1 leading-relaxed">
              {question.optionFigures ? (
                <GlyphBox glyphs={question.optionFigures[key]} label={question.options[key]} className="h-24 w-24 border-2 border-slate-800 bg-white" />
              ) : (
                question.options[key]
              )}
              {notes && <span className="mt-0.5 block text-sm font-semibold text-slate-700">{notes}</span>}
            </span>
            {reveal && question.subtest === 'TKP' ? (
              <span className="shrink-0 pt-1.5 text-sm font-semibold tabular-nums text-slate-700">{question.weights[key]} poin</span>
            ) : isBest ? (
              <Check size={20} aria-hidden className="mt-1.5 shrink-0 text-emerald-700" />
            ) : isBad ? (
              <X size={20} aria-hidden className="mt-1.5 shrink-0 text-rose-600" />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
