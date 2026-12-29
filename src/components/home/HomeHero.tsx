import { inBank } from '../../lib/bank'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Catalog, Question } from '../../types'
import { useAccount } from '../auth/account'
import { ButtonLink } from '../ui/Button'
import { Confetti } from '../ui/Confetti'
import { CountUp, EASE_OUT } from './HomeMotion'
import { LiveScreen, stepsFor } from './LiveScreen'
import { Participant, type Hair } from './Participant'

const people: { hair: Hair; skin: string }[] = [
  { hair: 'hijab', skin: '#c98d63' },
  { hair: 'pendek', skin: '#a86f49' },
  { hair: 'sanggul', skin: '#d9a279' },
  { hair: 'ikal', skin: '#8d5a3b' },
]

export function HomeHero({ catalog, samples }: { catalog: Catalog; samples: Question[] }) {
  const { status } = useAccount()
  const reduced = useReducedMotion()
  const last = stepsFor(samples) - 1
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 700], [0, -70])

  useEffect(() => {
    if (paused || reduced) return
    const wait = step === last ? 5200 : step % 2 ? 1300 : 1700
    const id = setTimeout(() => setStep((step + 1) % (last + 1)), wait)
    return () => clearTimeout(id)
  }, [step, paused, reduced, last])

  const shown = reduced ? last : step
  const passed = shown === last
  const facts = [
    { value: catalog.questions.filter(inBank).length, label: 'soal dengan pembahasan' },
    { value: 3, label: 'subtes bisa dilatih terpisah' },
    { value: 100, label: 'menit full try out' },
  ]
  const enter = (i: number) => ({ initial: { opacity: 0, y: 36 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.08 * i, ease: EASE_OUT } })

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0b414e_0%,#086577_60%,#0a7788_100%)] text-white">
      <div className="wrap relative grid items-end gap-x-12 lg:min-h-[min(calc(100vh-4.5rem),54rem)] lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,42rem)]">
        <div className="pb-6 pt-12 lg:self-center lg:py-16">
          <m.h1 {...enter(0)} className="text-[2.9rem] font-bold leading-[1.02] sm:text-6xl lg:text-[3.4rem] xl:text-[4.6rem]">Main tiap hari, siap di hari ujian</m.h1>
          <m.p {...enter(1)} className="mt-6 max-w-xl text-lg leading-relaxed text-white sm:text-xl">
            Latihan seru dengan XP, misi harian, dan naik level. Try outnya tetap serius: tampilan, waktu, dan ambang batas seperti ujian SKD CPNS.
          </m.p>
          <m.div {...enter(2)} className="mt-8 flex flex-wrap items-center gap-3">
            <m.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="relative inline-flex">
              <span aria-hidden className="absolute inset-0 rounded-full bg-sun motion-safe:animate-[denyut_2.4s_ease-out_infinite]" />
              <ButtonLink to={status === 'masuk' ? '/progres' : '/masuk'} variant="marked" className="relative !rounded-full !border-0 !px-8 !py-4 !text-lg">
                {status === 'masuk' ? 'Buka dashboard' : 'Masuk dan mulai try out'}
              </ButtonLink>
            </m.span>
            <a href="#coba" className="inline-flex min-h-[3.6rem] items-center rounded-full border-2 border-white/50 px-7 text-lg font-semibold transition-colors hover:border-white hover:bg-white/10">Coba 3 soal dulu</a>
          </m.div>
          <m.dl {...enter(3)} className="mt-10 flex gap-7 sm:gap-10">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end">
                <dt className="max-w-[8rem] text-sm leading-tight text-white sm:text-base">{f.label}</dt>
                <dd className="text-4xl font-bold text-sun sm:text-5xl"><CountUp to={f.value} /></dd>
              </div>
            ))}
          </m.dl>
        </div>

        <m.div initial={{ opacity: 0, y: 90 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT }} className="relative self-end pt-14 lg:pt-6">
          <m.div style={{ y: reduced ? 0 : lift }} className="relative">
            {!reduced && (
              <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="absolute bottom-full right-0 mb-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/30">
                {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
                <span className="sr-only">Jeda peragaan</span>
              </button>
            )}
            <div aria-hidden className="ruang-ujian"><LiveScreen questions={samples} step={shown} /></div>
          </m.div>
          {passed && !reduced && !paused && <Confetti />}
          <svg aria-hidden viewBox="0 0 640 210" className="relative -mt-12 block w-full overflow-visible">
            {people.map((p, i) => (
              <m.g key={p.hair} animate={paused || reduced ? { y: 0 } : { y: [0, passed ? -12 : -4, 0] }} transition={{ duration: passed ? 0.55 : 2.6 + i * 0.4, repeat: Infinity, delay: i * 0.12 }}>
                <Participant x={85 + i * 157} y={106} scale={0.92} {...p} cheer={passed} />
              </m.g>
            ))}
          </svg>
        </m.div>
      </div>
    </section>
  )
}
