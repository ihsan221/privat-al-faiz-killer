import { Check, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DashboardData, TopicRow } from '../../lib/analytics'
import { starsFor } from '../../lib/game'
import { SUBTEST_ORDER, SUBTESTS } from '../../lib/scoring'
import type { SubtestId } from '../../types'
import { SubtestIcon } from '../ui/SubtestIcon'
import { Stars } from './Stars'

const COLUMNS = 4
const ROW = 188
const CENTER = 50

const tone: Record<SubtestId, { node: string; banner: string; line: string }> = {
  TWK: { node: 'bg-twk text-white shadow-[0_7px_0_#07518a]', banner: 'bg-twk', line: '#b5d6f0' },
  TIU: { node: 'bg-tiu text-white shadow-[0_7px_0_#075e43]', banner: 'bg-tiu-ink', line: '#aadcc8' },
  TKP: { node: 'bg-tkp text-blue-950 shadow-[0_7px_0_#9a5200]', banner: 'bg-tkp-ink', line: '#f6cf9c' },
}

/** Posisi berkelok: baris genap ke kanan, baris ganjil ke kiri. */
const place = (i: number) => {
  const row = Math.floor(i / COLUMNS)
  const step = i % COLUMNS
  return { row, column: row % 2 ? COLUMNS - 1 - step : step }
}

const pathOf = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const { row, column } = place(i)
    return `${i ? 'L' : 'M'}${column * 100 + 50} ${row * ROW + CENTER}`
  }).join('')

function Unit({ subtest, topics, next }: { subtest: SubtestId; topics: TopicRow[]; next?: string }) {
  const earned = topics.reduce((sum, t) => sum + starsFor(t), 0)
  const rows = Math.ceil((topics.length + 1) / COLUMNS)
  const face = 'relative grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full transition-transform group-hover:-translate-y-1 group-active:translate-y-1 sm:h-[5rem] sm:w-[5rem]'
  const cell = (i: number) => ({ gridRow: place(i).row + 1, gridColumn: place(i).column + 1 })
  return (
    <section>
      <div className={`flex items-center gap-4 rounded-3xl px-5 py-4 text-white ${tone[subtest].banner}`}>
        <SubtestIcon subtest={subtest} size={34} />
        <h3 className="flex-1 text-xl font-bold leading-tight sm:text-2xl">{SUBTESTS[subtest].name}</h3>
        <p className="flex items-center gap-1.5 font-display text-lg font-bold tabular-nums"><Stars count={1} of={1} size={22} />{earned}/{topics.length * 3}</p>
      </div>
      <div className="relative mt-10">
        <svg aria-hidden viewBox={`0 0 ${COLUMNS * 100} ${rows * ROW}`} preserveAspectRatio="none" className="absolute inset-0 w-full" style={{ height: rows * ROW }}>
          <path d={pathOf(topics.length + 1)} fill="none" stroke={tone[subtest].line} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 24" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="relative grid grid-cols-4" style={{ gridAutoRows: ROW }}>
          {topics.map((t, i) => {
            const stars = starsFor(t)
            const isNext = next === t.topic
            return (
              <li key={t.topic} style={cell(i)}>
                <Link to={`/drill?topik=${encodeURIComponent(t.topic)}`} className="group flex flex-col items-center gap-1.5 px-1 pt-3 text-center">
                  {isNext && <span className="absolute z-10 -mt-9 whitespace-nowrap rounded-xl bg-pencil px-3 py-1 text-sm font-bold text-white motion-safe:animate-[lompat_1.6s_ease-in-out_infinite]">Mulai di sini</span>}
                  <span className={`${face} ${stars === 3 ? 'bg-sun text-blue-950 shadow-[0_7px_0_#c98f00]' : stars ? tone[subtest].node : 'bg-white text-slate-500 shadow-[0_7px_0_#c5d5da] ring-[3px] ring-inset ring-slate-300'} ${isNext ? 'outline outline-4 outline-offset-4 outline-sun' : ''}`}>
                    {stars === 3 ? <Check size={34} strokeWidth={3.5} aria-hidden /> : <SubtestIcon subtest={subtest} size={32} />}
                  </span>
                  <span className="mt-1.5 flex rounded-full bg-canvas px-1"><Stars count={stars} size={17} label={`${stars} dari 3 bintang`} /></span>
                  <span className="-mt-1 rounded-lg bg-canvas text-[13px] font-bold leading-tight group-hover:underline sm:text-[15px]">{t.topic}</span>
                </Link>
              </li>
            )
          })}
          <li style={cell(topics.length)}>
            <Link to="/packages" className="group flex flex-col items-center gap-1.5 px-1 pt-3 text-center">
              <span className={`${face} !rounded-[30%] bg-pencil text-sun shadow-[0_7px_0_#000]`}><Trophy size={34} aria-hidden /></span>
              <span className="mt-2 text-[13px] font-bold leading-tight group-hover:underline sm:text-[15px]">Uji di try out {subtest}</span>
            </Link>
          </li>
        </ol>
      </div>
    </section>
  )
}

/** Semua topik sebagai peta yang dijelajahi. Semuanya terbuka, urutannya hanya saran. */
export function QuestPath({ data }: { data: DashboardData }) {
  return (
    <section>
      <h2 className="text-3xl font-bold">Peta belajar</h2>
      <p className="mb-5 mt-1 text-slate-600">Satu bintang sudah dicoba, dua mencapai target lolos, tiga kamu kuasai.</p>
      <div className="space-y-4">
        {SUBTEST_ORDER.map((id) => (
          <Unit key={id} subtest={id} topics={data.topics.filter((t) => t.subtest === id)} next={data.weakest[0]?.topic ?? data.topics[0]?.topic} />
        ))}
      </div>
    </section>
  )
}
