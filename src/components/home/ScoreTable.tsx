import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { bankHref } from '../../lib/filters'
import { POINTS_PER_QUESTION, SUBTEST_ORDER, SUBTESTS, TOTAL_MAX, TOTAL_THRESHOLD } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { Reveal } from './HomeMotion'
import type { Question, SubtestId } from '../../types'

/** Nilai awal sengaja di atas total ambang batas tetapi gagal di TIU. */
const initial: Record<SubtestId, number> = { TWK: 110, TIU: 70, TKP: 190 }

/** Tabel nilai yang bisa digeser: total tinggi saja tidak cukup untuk lolos. */
export function ScoreTable({ questions }: { questions: Question[] }) {
  const [scores, setScores] = useState(initial)
  const total = SUBTEST_ORDER.reduce((sum, id) => sum + scores[id], 0)
  const failed = SUBTEST_ORDER.filter((id) => scores[id] < SUBTESTS[id].threshold)

  return (
    <section aria-labelledby="judul-nilai" id="materi" className="wrap py-16 lg:py-24">
      <div className="grid gap-x-12 gap-y-2 lg:grid-cols-2 lg:items-end">
        <h2 id="judul-nilai" className="text-4xl font-bold leading-[1.05] sm:text-6xl">Nilai total tinggi belum tentu lolos</h2>
        <p className="text-xl text-slate-700">Ketiga subtes harus mencapai batasnya masing-masing. Geser nilainya untuk melihat akibatnya.</p>
      </div>
      <Reveal className="mt-10 overflow-hidden rounded-[22px] border-2 border-blue-500 bg-white">
        {SUBTEST_ORDER.map((id) => {
          const { name, max, threshold } = SUBTESTS[id]
          const items = questions.filter((q) => q.subtest === id)
          const gap = scores[id] - threshold
          return (
            <div key={id} className="grid gap-x-8 gap-y-2 border-b border-blue-300 p-5 md:grid-cols-[1.15fr_1fr_7rem] md:items-center">
              <div>
                <h3 className={`text-xl font-bold ${subtestStyle[id].ink}`}>{id}, {name}</h3>
                <p className="mt-1 text-slate-700">{[...new Set(items.map((q) => q.topic))].join(', ')}.</p>
                <Link to={bankHref({ subtest: id })} className="link inline-flex min-h-11 items-center">Lihat {items.length} soal {id}</Link>
              </div>
              <div className="relative pb-5">
                <label htmlFor={`skor-${id}`} className="sr-only">Nilai {name}</label>
                <input
                  id={`skor-${id}`}
                  type="range"
                  min={0}
                  max={max}
                  // TWK dan TIU naik per soal benar, TKP per poin.
                  step={id === 'TKP' ? 1 : POINTS_PER_QUESTION}
                  value={scores[id]}
                  onChange={(e) => setScores({ ...scores, [id]: Number(e.target.value) })}
                  className="range"
                  style={{ '--warna': subtestStyle[id].hex, '--isi': `${(scores[id] / max) * 100}%` } as CSSProperties}
                />
                {/* Lebar pegangan 24px, jadi posisi garis digeser agar sejajar. */}
                <span className="absolute bottom-0 -translate-x-1/2 whitespace-nowrap text-sm font-medium text-slate-700" style={{ left: `calc(12px + (100% - 24px) * ${threshold / max})` }}>
                  <span aria-hidden className="absolute -top-4 left-1/2 h-4 w-0.5 bg-blue-950" />
                  minimal {threshold}
                </span>
              </div>
              <p className="flex items-baseline gap-3 md:block md:text-right">
                <span className="text-4xl font-bold tabular-nums">{scores[id]}</span>
                <span className={`block font-semibold ${gap < 0 ? 'text-rose-800' : 'text-emerald-800'}`}>{gap < 0 ? `Kurang ${-gap}` : 'Memenuhi'}</span>
              </p>
            </div>
          )
        })}
        <div role="status" className={`flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 p-5 ${failed.length ? 'bg-sun-soft' : 'bg-emerald-50'}`}>
          <p className="text-xl font-bold">
            {failed.length ? `Belum lolos, karena ${failed.join(' dan ')} di bawah batas` : 'Lolos ambang batas'}
          </p>
          <p className="text-lg"><span className="text-3xl font-bold tabular-nums">{total}</span> dari {TOTAL_MAX}, jumlah ketiga batas {TOTAL_THRESHOLD}</p>
        </div>
      </Reveal>
    </section>
  )
}
