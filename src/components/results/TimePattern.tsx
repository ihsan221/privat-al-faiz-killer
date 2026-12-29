import { diagnose, pickQuestions, TARGET_SECONDS, type Diagnosis } from '../../lib/scoring'
import type { Attempt, Question } from '../../types'
import { diagnosisLabel } from './DiagnosisBadge'

const parts: { id: Diagnosis; fill: string; advice: string }[] = [
  { id: 'cepat-benar', fill: 'bg-emerald-700', advice: 'Sudah aman, pertahankan.' },
  { id: 'lambat-benar', fill: 'bg-blue-500', advice: 'Paham, tinggal dipercepat.' },
  { id: 'cepat-salah', fill: 'bg-sun', advice: 'Baca lagi soalnya sebelum menjawab.' },
  { id: 'lambat-salah', fill: 'bg-rose-400', advice: 'Pelajari ulang materinya.' },
  { id: 'kosong', fill: 'bg-slate-400', advice: 'Tetap isi, salah tidak mengurangi nilai.' },
]

/** Gabungan semua try out: apakah masalahnya di waktu atau di materi. */
export function TimePattern({ attempts, questions }: { attempts: Attempt[]; questions: Question[] }) {
  const counts = new Map<Diagnosis, number>()
  let total = 0
  for (const a of attempts) {
    for (const q of pickQuestions(questions, a.questionIds)) {
      const d = diagnose(q, a.answers[q.id], a.timeSpent[q.id] ?? 0)
      counts.set(d, (counts.get(d) ?? 0) + 1)
      total++
    }
  }
  const shown = parts.filter((p) => counts.get(p.id))

  return (
    <section className="panel p-5">
      <h2 className="text-xl font-bold">Masalahnya di waktu atau di materi?</h2>
      <p className="mt-1 text-slate-600">Dari {total} soal di semua try out. Cepat berarti paling lama {TARGET_SECONDS} detik.</p>
      <div aria-hidden className="mt-4 flex h-6 gap-0.5 overflow-hidden rounded-xl">
        {shown.map((p) => <span key={p.id} className={p.fill} style={{ flexGrow: counts.get(p.id), flexBasis: 0 }} />)}
      </div>
      <ul className="mt-3">
        {shown.map((p) => (
          <li key={p.id} className="grid grid-cols-[1rem_3rem_1fr] items-baseline gap-x-2 border-t border-hairline py-2 first:border-t-0 sm:grid-cols-[1rem_3rem_12rem_1fr]">
            <span aria-hidden className={`h-3.5 w-3.5 self-center ${p.fill}`} />
            <span className="text-lg font-bold tabular-nums">{Math.round((counts.get(p.id)! / total) * 100)}%</span>
            <span className="font-semibold">{diagnosisLabel(p.id)}</span>
            <span className="col-start-3 text-slate-600 sm:col-start-auto">{p.advice}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
