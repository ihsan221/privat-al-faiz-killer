import { ChevronDown } from 'lucide-react'
import { formatDuration } from '../../lib/format'
import { bestOption, pointsFor, type Diagnosis } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import type { OptionKey, Question } from '../../types'
import { BookmarkButton } from '../question/BookmarkButton'
import { Explanation } from '../question/Explanation'
import { FigureView } from '../question/FigureView'
import { OptionList } from '../question/OptionList'
import { DiagnosisBadge } from './DiagnosisBadge'

export interface ReviewRow {
  number: number
  question: Question
  answer?: OptionKey
  seconds: number
  diagnosis: Diagnosis
  doubtful: boolean
}

interface Props {
  row: ReviewRow
  open: boolean
  onToggle: () => void
  bookmarked: boolean
  onToggleBookmark: () => void
}

export function ReviewItem({ row, open, onToggle, bookmarked, onToggleBookmark }: Props) {
  const { number, question, answer, seconds, diagnosis, doubtful } = row
  const isTkp = question.subtest === 'TKP'

  return (
    <li id={`soal-${number}`} className="scroll-mt-20">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="grid w-full grid-cols-[2rem_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3.5 text-left hover:bg-slate-50 sm:px-5 md:grid-cols-[2rem_1fr_6.5rem_6.5rem_6.5rem_11rem_1.25rem]"
      >
        <span className="font-bold">{number}</span>
        <span className="min-w-0">
          <span className="block truncate font-medium">{question.stem.replace(/\n+/g, ' ')}</span>
          <span className={`text-sm font-medium ${subtestStyle[question.subtest].ink}`}>{question.subtest}, {question.topic}{doubtful && ', ditandai ragu'}</span>
        </span>
        <ChevronDown size={20} aria-hidden className={`text-slate-500 transition-transform md:order-last ${open ? 'rotate-180' : ''}`} />
        <span className="col-span-2 col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm md:contents md:text-base">
          <span>
            <span className="text-slate-600 md:sr-only">Jawabanmu </span>
            <span className="font-semibold">{answer ?? 'Kosong'}</span>
            {isTkp && answer && <span className="text-slate-600"> ({pointsFor(question, answer)} poin)</span>}
          </span>
          <span>
            <span className="text-slate-600 md:sr-only">{isTkp ? 'Terbaik ' : 'Kunci '}</span>
            <span className="font-semibold">{bestOption(question)}</span>
            {isTkp && <span className="text-slate-600"> (5 poin)</span>}
          </span>
          <span className="text-slate-700">{formatDuration(seconds)}</span>
          <span><DiagnosisBadge value={diagnosis} /></span>
        </span>
      </button>
      {open && (
        <div className="px-4 pb-6 sm:px-5 md:pl-16">
          <div className="flex items-start justify-between gap-3">
            <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed">{question.stem}</p>
            <BookmarkButton active={bookmarked} onToggle={onToggleBookmark} />
          </div>
          {question.figure && <div className="mt-5"><FigureView figure={question.figure} /></div>}
          <div className="mt-4"><OptionList question={question} selected={answer} reveal /></div>
          <Explanation>{question.explanation}</Explanation>
        </div>
      )}
    </li>
  )
}
