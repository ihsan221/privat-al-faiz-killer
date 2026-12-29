import { m } from 'framer-motion'
import type { ReactNode } from 'react'

export type Hair = 'hijab' | 'pendek' | 'ikal' | 'sanggul' | 'kosong'

const DARK = '#2b2d31'
const LINE = '#22303a'

const hairShape: Record<Exclude<Hair, 'hijab' | 'kosong'>, ReactNode> = {
  pendek: <path d="M-31 -60q-4-44 31-44t31 44q-5 14-10 18-21 8-42 0-5-4-10-18z" fill={DARK} />,
  ikal: <>{[[-24, -78], [-10, -92], [8, -93], [23, -80], [-24, -62], [24, -62], [0, -72], [-12, -54], [12, -54]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" fill={DARK} />)}</>,
  sanggul: <><path d="M-31 -56q-4-48 31-48t31 48q-5 16-31 16t-31-16z" fill={DARK} /><circle cy="-66" r="16" fill={DARK} stroke="#565a62" strokeWidth="2.5" /></>,
}

function Arm({ side, up, skin }: { side: 1 | -1; up: boolean; skin: string }) {
  return (
    <g transform={`translate(${side * 44} 18)`}>
      <m.g
        initial={false}
        animate={{ rotate: up ? 0 : side * 160 }}
        transition={{ type: 'spring', stiffness: 170, damping: 13 }}
        style={{ originX: '0px', originY: '0px', transformBox: 'view-box' }}
      >
        <path d={`M0 0L${side * 26} -92`} stroke={LINE} strokeWidth="32" strokeLinecap="round" />
        <circle cx={side * 31} cy="-112" r="15" fill={skin} stroke={LINE} strokeWidth="3" />
        <path d={`M0 0L${side * 26} -92`} stroke="#fff" strokeWidth="26" strokeLinecap="round" />
      </m.g>
    </g>
  )
}

interface Props {
  x: number
  y: number
  scale?: number
  hair: Hair
  skin?: string
  /** Meja dan monitor di depan peserta. */
  desk?: boolean
  accent?: string
  /** Mengangkat kedua tangan. */
  cheer?: boolean
}

/** Peserta ujian dilihat dari belakang; `kosong` berarti kursinya belum terisi. */
export function Participant({ x, y, scale = 1, hair, skin = '#c98d63', desk = false, accent = '#0b8a63', cheer = false }: Props) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {desk && (
        <>
          <path d="M-14 -84h28l5 24h-38z" fill={LINE} />
          <rect x="-66" y="-172" width="132" height="92" rx="5" fill={LINE} />
          <rect x="-59" y="-165" width="118" height="78" fill="#fff" />
          {[70, 52, 60].map((w, i) => <rect key={w} x="-46" y={-152 + i * 12} width={w} height="5" fill={accent} />)}
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-42 + i * 14} cy="-107" r="4.5" fill={i === 1 ? DARK : '#fff'} stroke={accent} strokeWidth="1.6" />)}
          <rect x="-118" y="-62" width="236" height="13" fill="#b9713a" />
          <rect x="-118" y="-49" width="236" height="62" fill="#d58a4b" />
        </>
      )}
      {hair === 'kosong' ? (
        <>
          <path d="M-52 70v-66q0-14 14-14h76q14 0 14 14v66z" fill="#f7d154" stroke={LINE} strokeWidth="4" />
          <path d="M0 78v36M-34 128l34-16 34 16" stroke={LINE} strokeWidth="8" fill="none" />
          <path d="M-58 66h116v14h-116z" fill={LINE} />
        </>
      ) : (
        <>
          <Arm side={-1} up={cheer} skin={skin} />
          <Arm side={1} up={cheer} skin={skin} />
          <path d="M-62 130q-4-138 30-150 14-6 32-6t32 6q34 12 30 150z" fill="#fff" stroke={LINE} strokeWidth="3" />
          <path d="M0 -20v138" stroke="#cfd9dd" strokeWidth="2.5" />
          {hair === 'hijab' ? (
            <>
              <path d="M-36 -58q0-44 36-44t36 44q0 22 12 46 6 18-48 18t-48-18q12-24 12-46z" fill={DARK} />
              <path d="M-20 0q20 10 40 0" stroke="#565a62" strokeWidth="2.5" fill="none" />
            </>
          ) : (
            <>
              <rect x="-13" y="-42" width="26" height="24" fill={skin} />
              <path d="M-22 -22q22 12 44 0l4 8q-26 14-52 0z" fill="#fff" stroke={LINE} strokeWidth="3" />
              <circle cx="-31" cy="-62" r="7" fill={skin} />
              <circle cx="31" cy="-62" r="7" fill={skin} />
              <ellipse cy="-66" rx="30" ry="35" fill={skin} />
              {hairShape[hair]}
            </>
          )}
          <path d="M-46 134v-66q0-12 12-12h68q12 0 12 12v66z" fill="#2a7f9e" stroke={LINE} strokeWidth="4" />
        </>
      )}
    </g>
  )
}
