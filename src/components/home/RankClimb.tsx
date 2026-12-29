import { m, useInView, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { RANKS } from '../../lib/game'
import { Kancil } from '../game/Kancil'
import { Reveal } from './HomeMotion'

const last = RANKS.length - 1
const groupTone = ['bg-blue-400', 'bg-twk', 'bg-tiu', 'bg-tkp']
const heightOf = (i: number) => 12 + (i / last) * 52
const control = 'grid h-12 w-12 place-items-center rounded-full border-2 border-blue-950 bg-white text-blue-950 transition-colors hover:bg-blue-100'

/** Kancil melompat sendiri menaiki tangga level. Tombol dan usapan mempercepat atau memundurkannya. */
export function RankClimb() {
  const ref = useRef<HTMLDivElement>(null)
  const touchX = useRef(0)
  const reduced = useReducedMotion()
  const seen = useInView(ref, { amount: 0.5 })
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const move = (by: number) => setAt((now) => (now + by + RANKS.length) % RANKS.length)

  useEffect(() => {
    if (!seen || paused || reduced) return
    const id = setTimeout(() => move(1), at === last ? 3600 : 1700)
    return () => clearTimeout(id)
  }, [at, seen, paused, reduced])

  const cell = 100 / RANKS.length
  return (
    <section id="level" className="overflow-hidden bg-canvas pt-16 lg:pt-24">
      <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-2">
        <Reveal from="kiri"><h2 className="text-4xl font-bold leading-[1.05] sm:text-6xl">Latihannya serasa main game</h2></Reveal>
        <Reveal from="kanan" className="space-y-3 text-lg text-slate-700 sm:text-xl">
          <p>Tiap jawaban memberi XP, dan levelmu naik dari Pemula sampai Puh Sepuh kalau rajin dan nilainya bagus. Ada misi harian, combo, dan lencana untuk dikejar.</p>
          <p className="font-bold text-blue-950">Begitu masuk try out, semua itu hilang. Hanya ada soal, waktu, dan peta jawaban.</p>
        </Reveal>
      </div>
      <div
        ref={ref}
        aria-hidden
        className="relative mt-6 h-[27rem] sm:h-[34rem]"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          const moved = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(moved) > 48) move(moved < 0 ? 1 : -1)
        }}
      >
        <div className="absolute inset-0 flex items-end">
          {RANKS.map((r, i) => (
            <div key={r.title} className="flex h-full flex-1 flex-col justify-end">
              <div className={`flex justify-center border-t-[6px] border-blue-950 px-1 pt-2 text-center font-display text-sm font-bold transition-colors duration-300 xl:text-lg ${i <= at ? `${groupTone[Math.floor(i / 2)]} ${i < 2 || i > 5 ? 'text-blue-950' : 'text-white'}` : 'bg-blue-100 text-slate-600'}`} style={{ height: `${heightOf(i)}%` }}>
                <span className="hidden md:block">{r.title}</span>
              </div>
            </div>
          ))}
        </div>
        <m.div
          initial={false}
          animate={{ left: `${(at + 0.5) * cell}%`, bottom: `${heightOf(at)}%` }}
          transition={{ duration: reduced ? 0 : 0.5, ease: 'easeInOut' }}
          className="absolute"
        >
          {/* Diberi key supaya lompatan diputar ulang di setiap level. */}
          <m.div
            key={at}
            initial={{ y: 0 }}
            animate={reduced ? {} : { y: [0, -58, 0, -12, 0], scaleY: [0.88, 1.06, 0.9, 1.02, 1] }}
            transition={{ duration: 0.75, times: [0, 0.34, 0.67, 0.84, 1], ease: 'easeOut' }}
            style={{ originY: 1 }}
          >
            <div className={`flex -translate-x-1/2 flex-col items-center ${at > 5 ? 'max-md:-translate-x-[80%]' : at < 1 ? 'max-md:-translate-x-[20%]' : ''}`}>
              <p className="mb-1 whitespace-nowrap rounded-2xl bg-pencil px-4 py-1.5 font-display text-base font-bold text-white sm:text-lg">{RANKS[at].title}</p>
              <Kancil level={at} mood={at === last ? 'sorak' : 'senang'} className="w-24 sm:w-36" />
            </div>
          </m.div>
        </m.div>
      </div>
      <div role="group" aria-label="Contoh level" className="flex items-center justify-center gap-3 border-t-[6px] border-blue-950 px-4 py-4">
        {/* Penyeimbang tombol jeda supaya panah dan tulisan tetap di tengah. */}
        {!reduced && <span aria-hidden className="w-12" />}
        <button type="button" onClick={() => move(-1)} className={control}><ChevronLeft aria-hidden /><span className="sr-only">Level sebelumnya</span></button>
        <p className="w-32 text-center font-semibold tabular-nums text-slate-700">Level {at + 1} dari {RANKS.length}<span className="sr-only">: {RANKS[at].title}</span></p>
        <button type="button" onClick={() => move(1)} className={control}><ChevronRight aria-hidden /><span className="sr-only">Level berikutnya</span></button>
        {!reduced && (
          <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={control}>
            {paused ? <Play size={20} aria-hidden /> : <Pause size={20} aria-hidden />}
            <span className="sr-only">Jeda lompatan</span>
          </button>
        )}
      </div>
    </section>
  )
}
