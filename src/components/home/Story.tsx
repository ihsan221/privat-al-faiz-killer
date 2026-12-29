import { AnimatePresence, m } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { SUBTEST_ORDER, SUBTESTS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import { CountUp, EASE_OUT } from './HomeMotion'

const rise = (i: number) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.12 + i * 0.12, duration: 0.45, ease: EASE_OUT } })

function MapScene() {
  return (
    <>
      <p className="flex items-baseline justify-between text-lg font-semibold">Peta soal <span className="text-4xl font-bold tabular-nums">1:12:48</span></p>
      <div className="mt-6 grid grid-cols-8 gap-2 sm:grid-cols-10">
        {Array.from({ length: 50 }, (_, i) => (
          <span key={i} className="bubble relative aspect-square w-full text-xs sm:text-sm">
            {i + 1}
            {i < 34 && i !== 12 && (
              <m.span initial={{ scale: 0 }} animate={{ scale: 1.06 }} transition={{ delay: 0.2 + i * 0.035, type: 'spring', stiffness: 420, damping: 20 }} className={`absolute -inset-px grid place-items-center rounded-full font-semibold ${i % 11 === 6 ? 'bg-sun text-blue-950' : 'bubble-on'}`}>{i + 1}</m.span>
            )}
          </span>
        ))}
      </div>
      <p className="mt-5 text-slate-700">Hitam sudah dijawab, kuning masih ragu-ragu.</p>
    </>
  )
}

function ScoreScene() {
  const sample = { TWK: 93, TIU: 65, TKP: 168 }
  return (
    <>
      <p className="text-lg font-semibold">Skor simulasi</p>
      <p className="text-8xl font-bold leading-none"><CountUp to={326} /></p>
      <ul className="mt-7 space-y-6">
        {SUBTEST_ORDER.map((id, i) => {
          const { threshold, max, name } = SUBTESTS[id]
          const gap = sample[id] - threshold
          return (
            <li key={id}>
              <p className="flex justify-between"><span><b>{id}</b> <span className="hidden sm:inline">{name}</span></span><b className={gap < 0 ? 'text-rose-800' : 'text-emerald-800'}>{gap < 0 ? `kurang ${-gap}` : `lebih ${gap}`}</b></p>
              <div className={`relative mt-1.5 h-5 ${subtestStyle[id].soft}`}>
                <m.div initial={{ scaleX: 0 }} animate={{ scaleX: sample[id] / max }} transition={{ delay: 0.2 + i * 0.18, duration: 0.9, ease: EASE_OUT }} className={`h-full origin-left ${subtestStyle[id].fill}`} />
                <span className="absolute -bottom-1.5 -top-1.5 w-[3px] bg-blue-950" style={{ left: `${(threshold / max) * 100}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

const diagnoses = [
  { time: 21, label: 'Cepat dan benar', note: 'Sudah aman', tone: 'bg-emerald-50 border-emerald-700' },
  { time: 18, label: 'Cepat tapi salah', note: 'Baca lagi soalnya', tone: 'bg-sun-soft border-sun-deep' },
  { time: 96, label: 'Lambat tapi benar', note: 'Paham, tinggal dipercepat', tone: 'bg-blue-50 border-blue-500' },
  { time: 104, label: 'Lambat dan salah', note: 'Pelajari ulang materinya', tone: 'bg-rose-50 border-rose-700' },
]

function ReasonScene() {
  return (
    <>
      <p className="text-lg font-semibold">Waktu dan jawaban dibaca bersama</p>
      <ul className="mt-5 space-y-3">
        {diagnoses.map((d, i) => (
          <m.li key={d.label} {...rise(i)} className={`flex items-center gap-5 rounded-[12px] border-l-[6px] px-5 py-3.5 ${d.tone}`}>
            <span className="w-16 shrink-0 text-3xl font-bold tabular-nums">{d.time}<span className="text-sm font-medium"> dtk</span></span>
            <span><b className="block text-lg">{d.label}</b><span className="text-slate-700">{d.note}</span></span>
          </m.li>
        ))}
      </ul>
    </>
  )
}

const growth = [{ topic: 'Analitis', before: 13, after: 58 }, { topic: 'Bela Negara', before: 14, after: 71 }, { topic: 'Soal Cerita', before: 17, after: 52 }]

function DrillScene() {
  return (
    <>
      <p className="text-lg font-semibold">Penguasaan topik terlemah</p>
      <ul className="mt-6 space-y-8">
        {growth.map((g, i) => (
          <li key={g.topic}>
            <p className="flex items-baseline justify-between text-xl font-bold">{g.topic}<span className="text-4xl"><CountUp to={g.after} />%</span></p>
            <div className="relative mt-1.5 h-5 bg-blue-100">
              <m.div initial={{ scaleX: g.before / 100 }} animate={{ scaleX: g.after / 100 }} transition={{ delay: 0.3 + i * 0.2, duration: 1.1, ease: EASE_OUT }} className="h-full origin-left bg-blue-500" />
              <span className="absolute inset-y-0 left-0 bg-pencil" style={{ width: `${g.before}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-slate-700">Hitam sebelum drill, biru sesudahnya.</p>
    </>
  )
}

const steps: { title: string; text: string; scene: ReactNode }[] = [
  { title: 'Duduk dan kerjakan seperti ujiannya', text: 'Waktu mundur, tanda ragu-ragu, dan peta soal bekerja seperti di ruang CAT. Kalau harus berhenti, sisa waktunya tersimpan.', scene: <MapScene /> },
  { title: 'Skor keluar begitu kamu selesai', text: 'Nilai TWK, TIU, dan TKP langsung dibandingkan dengan ambang batasnya, jadi kamu tahu kurang berapa poin.', scene: <ScoreScene /> },
  { title: 'Lihat kenapa jawabanmu salah', text: 'Terburu-buru dan belum paham butuh latihan yang berbeda. Waktu tiap soal dicatat supaya keduanya bisa dibedakan.', scene: <ReasonScene /> },
  { title: 'Latih yang lemah saja', text: 'Drill mengambil soal dari topik yang paling jauh dari target. Pembahasannya muncul begitu kamu menjawab.', scene: <DrillScene /> },
]

const frame = 'rounded-[22px] bg-white p-6 shadow-[0_24px_60px_-28px_rgb(18_62_79/0.55)] ring-1 ring-blue-200 sm:p-9'

/** Panel di kanan berganti mengikuti langkah yang sedang dibaca. */
export function Story() {
  const [active, setActive] = useState(0)
  return (
    <section id="cara-kerja" className="bg-blue-100">
      <div className="wrap grid gap-x-16 py-16 lg:grid-cols-2 lg:py-0">
        <div>
          {steps.map((s, i) => (
            <m.div
              key={s.title}
              onViewportEnter={() => setActive(i)}
              viewport={{ margin: '-49% 0px -49% 0px' }}
              className="flex flex-col justify-center py-8 lg:min-h-[78vh] lg:py-0"
            >
              <h2 className={`text-4xl font-bold leading-[1.06] transition-opacity duration-300 sm:text-5xl ${active === i ? '' : 'lg:opacity-40'}`}>{s.title}</h2>
              <p className={`mt-4 max-w-lg text-lg leading-relaxed text-slate-700 transition-opacity duration-300 sm:text-xl ${active === i ? '' : 'lg:opacity-40'}`}>{s.text}</p>
              <m.div aria-hidden initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, ease: EASE_OUT }} className={`mt-6 lg:hidden ${frame}`}>{s.scene}</m.div>
            </m.div>
          ))}
        </div>
        <div aria-hidden className="hidden lg:block">
          <div className="sticky top-[4.5rem] flex h-[calc(100vh-4.5rem)] items-center">
            <div className={`relative h-[31rem] w-full overflow-hidden ${frame}`}>
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={active} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50, transition: { duration: 0.18 } }} transition={{ duration: 0.45, ease: EASE_OUT }}>
                  {steps[active].scene}
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
