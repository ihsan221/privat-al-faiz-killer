import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatClock } from '../../lib/format'
import type { CatSession, Tryout } from '../../types'
import { Kancil } from '../game/Kancil'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

const rules = [
  ['Jangan buka internet.', 'Kocak, ini try out, bukan open book.'],
  ['Jangan pakai GPT.', 'Pakai otak sendiri, masih garansi kok.'],
  ['Jangan tanya teman.', 'Dia juga lagi bingung.'],
  ['HP taruh dulu.', 'Chat dari dia bisa nunggu, itu juga kalau ada.'],
  ['Kebelet? Sekarang aja.', 'Timernya nggak punya perasaan.'],
  ['Jangan asal pilih C.', 'Itu mitos, bukan strategi.'],
]

/** Ruang tunggu sebelum try out. Soal belum tampil dan waktu belum berjalan. */
export function StartGate({ tryout, session, onStart }: { tryout: Tryout; session: CatSession; onStart: () => void }) {
  const [open, setOpen] = useState(true)
  return (
    <main className="grid min-h-screen place-items-center bg-blue-50 px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-white px-6 pt-8 text-center sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">{tryout.title}</h1>
        <p className="mt-2 text-lg tabular-nums">{session.questionIds.length} soal, waktu {formatClock(session.remainingSec)}</p>
        <p className="mt-4 text-slate-700">Santai, waktunya belum jalan. Klik Mulai kalau sudah siap.</p>
        <Button onClick={onStart} className="mt-6 w-full !py-3.5 !text-xl">Mulai</Button>
        <div className="mt-3 flex flex-wrap justify-center gap-x-6">
          <button type="button" onClick={() => setOpen(true)} className="link min-h-11">Baca aturan lagi</button>
          <Link to="/packages" className="link inline-flex min-h-11 items-center">Nggak jadi, kembali</Link>
        </div>
        <Kancil mood="mikir" className="mx-auto mt-4 w-36" />
      </section>

      <Dialog open={open} onClose={() => setOpen(false)} title="Eits, baca aturannya dulu!">
        <ol className="mt-4 space-y-2.5">
          {rules.map(([rule, joke], i) => (
            <li key={rule} className="flex gap-3 leading-snug">
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun font-display font-bold">{i + 1}</span>
              <span><b>{rule}</b> {joke}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex items-end gap-3 rounded-2xl bg-sun-soft px-4 pt-3">
          <Kancil mood="sorak" className="w-20 shrink-0" />
          <p className="self-center pb-3 font-display text-lg font-bold leading-snug">Selamat latihan, semoga kamu lulus ya! Siap mulai?</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button onClick={onStart} className="!py-3 !text-lg">Ya</Button>
          <Button variant="secondary" onClick={() => setOpen(false)} className="!py-3 !text-lg">Tidak</Button>
        </div>
      </Dialog>
    </main>
  )
}
