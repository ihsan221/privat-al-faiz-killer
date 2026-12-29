import { useState } from 'react'
import { useBookmarks } from '../../hooks/useBookmarks'
import { isCorrect, TARGET_SECONDS, type Diagnosis } from '../../lib/scoring'
import { MapLegend, QuestionMap, type CellTone } from '../question/QuestionMap'
import { Segmented } from '../ui/Segmented'
import { diagnosisLabel } from './DiagnosisBadge'
import { ReviewItem, type ReviewRow } from './ReviewItem'

type Filter = 'semua' | 'ragu' | Diagnosis

const diagnoses: Diagnosis[] = ['cepat-benar', 'lambat-benar', 'cepat-salah', 'lambat-salah', 'kosong']

export function ReviewList({ rows, initialBookmarks }: { rows: ReviewRow[]; initialBookmarks: string[] }) {
  const [filter, setFilter] = useState<Filter>('semua')
  const [openIds, setOpenIds] = useState<string[]>([])
  const { bookmarks, toggle } = useBookmarks(initialBookmarks)

  const matches = (r: ReviewRow, f: Filter) => f === 'semua' || (f === 'ragu' ? r.doubtful : r.diagnosis === f)
  const options = (['semua', ...diagnoses, 'ragu'] as Filter[])
    .map((value) => ({
      value,
      label: value === 'semua' ? 'Semua' : value === 'ragu' ? 'Ragu-ragu' : diagnosisLabel(value),
      count: rows.filter((r) => matches(r, value)).length,
    }))
    .filter((o) => o.value === 'semua' || o.count > 0)
  const visible = rows.filter((r) => matches(r, filter))

  const toneOf = (r: ReviewRow): CellTone =>
    !r.answer ? 'empty' : isCorrect(r.question, r.answer) ? 'correct' : 'wrong'
  const toneLabel = { empty: 'kosong', correct: 'tepat', wrong: 'belum tepat' } as Record<CellTone, string>

  const jumpTo = (index: number) => {
    const row = rows[index]
    setFilter('semua')
    setOpenIds((ids) => (ids.includes(row.question.id) ? ids : [...ids, row.question.id]))
    // Tunggu daftar tampil lengkap sebelum menggulir.
    setTimeout(() => document.getElementById(`soal-${row.number}`)?.scrollIntoView(), 0)
  }

  return (
    <>
      <section className="panel p-6 sm:p-8">
        <h2 className="mb-4 text-xl font-bold">Peta jawaban</h2>
        <QuestionMap cells={rows.map((r) => ({ id: r.question.id, number: r.number, tone: toneOf(r), label: toneLabel[toneOf(r)] }))} onSelect={jumpTo} />
        <div className="mt-4">
          <MapLegend
            items={[
              { tone: 'correct', label: 'Tepat (TKP: 4 atau 5 poin)' },
              { tone: 'wrong', label: 'Belum tepat' },
              { tone: 'empty', label: 'Kosong' },
            ]}
          />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Review per soal</h2>
        <p className="mb-3 mt-0.5 text-slate-600">
          Cepat berarti paling lama {TARGET_SECONDS} detik, sesuai jatah 100 menit untuk 110 soal.
        </p>
        <Segmented label="Saring review" value={filter} options={options} onChange={setFilter} />
        <div className="panel mt-4 overflow-hidden">
          <div aria-hidden className="hidden grid-cols-[2rem_1fr_6.5rem_6.5rem_6.5rem_11rem_1.25rem] gap-x-3 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-600 md:grid">
            <span>No.</span><span>Soal</span><span>Jawabanmu</span><span>Terbaik</span><span>Waktu</span><span>Diagnosis</span>
          </div>
          <ul className="divide-y divide-slate-200">
            {visible.map((row) => {
              const id = row.question.id
              return (
                <ReviewItem
                  key={id}
                  row={row}
                  open={openIds.includes(id)}
                  onToggle={() => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))}
                  bookmarked={bookmarks.includes(id)}
                  onToggleBookmark={() => void toggle(id)}
                />
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
