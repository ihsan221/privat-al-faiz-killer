import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { Participant, type Hair } from './Participant'

const hairs: Hair[] = ['hijab', 'pendek', 'sanggul', 'ikal', 'pendek', 'hijab', 'ikal']
const skins = ['#c98d63', '#a86f49', '#d9a279', '#8d5a3b']
const accents = ['#0a74c4', '#0b8a63', '#e07b00']

const row = (y: number, scale: number, count: number, gap: number, offset: number, empty = -1) =>
  Array.from({ length: count }, (_, i) => (
    <Participant key={i} x={720 - ((count - 1) * gap) / 2 + i * gap} y={y} scale={scale} hair={i === empty ? 'kosong' : hairs[(i * 3 + offset) % hairs.length]} skin={skins[(i + offset) % 4]} accent={accents[(i + offset) % 3]} desk />
  ))

/** Penutup: barisan peserta bergerak beda kecepatan, satu kursi masih kosong. */
export function RoomScene({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const near = useTransform(scrollYProgress, [0, 1], [260, 0])
  const middle = useTransform(scrollYProgress, [0, 1], [150, 0])
  const hand = useTransform(scrollYProgress, [0, 1], [-360, 0])
  return (
    <section ref={ref} className="relative overflow-hidden border-t-[3px] border-blue-950 bg-sun">
      <div className="wrap relative z-10 pt-16 text-center lg:pt-20">{children}</div>
      <svg aria-hidden viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="block overflow-visible h-[26rem] w-full lg:h-[33rem]">
        <rect y="80" width="1440" height="440" fill="#9cc6d4" />
        <rect y="72" width="1440" height="12" fill="#22303a" />
        <circle cx="1290" cy="-10" r="62" fill="#fff" stroke="#22303a" strokeWidth="7" />
        <g transform="translate(1290 -10)">
          <path d="M0 0l-22 -24" stroke="#22303a" strokeWidth="7" strokeLinecap="round" />
          <m.g style={{ rotate: reduced ? 0 : hand, originX: '0px', originY: '0px', transformBox: 'view-box' }}><path d="M0 0V-42" stroke="#22303a" strokeWidth="5" strokeLinecap="round" /></m.g>
        </g>
        {row(145, 0.5, 8, 178, 0)}
        <m.g style={{ y: reduced ? 0 : middle }}>{row(242, 0.72, 6, 250, 4)}</m.g>
        <m.g style={{ y: reduced ? 0 : near }}>{row(378, 1.02, 5, 322, 2, 2)}</m.g>
      </svg>
    </section>
  )
}
