import type { Figure, Glyph } from '../../types'

const INK = '#0f172a'
const RADIUS = 34

function polygon(sides: number) {
  // Sisi genap diputar supaya alasnya datar.
  const start = -Math.PI / 2 + (sides % 2 ? 0 : Math.PI / sides)
  return Array.from({ length: sides }, (_, i) => {
    const a = start + (i * 2 * Math.PI) / sides
    return `${(RADIUS * Math.cos(a)).toFixed(2)},${(RADIUS * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

const POINTS: Partial<Record<Glyph['shape'], string>> = {
  triangle: polygon(3),
  square: polygon(4),
  pentagon: polygon(5),
  hexagon: polygon(6),
  arrow: '0,-36 24,-6 9,-6 9,34 -9,34 -9,-6 -24,-6',
  ell: '-18,-34 -4,-34 -4,20 26,20 26,34 -18,34',
  flag: '-22,-36 26,-20 -12,-2 -12,36 -22,36',
}

/** Siluet ornamen, digambar dalam kotak -36 sampai 36. */
const PATHS: Partial<Record<Glyph['shape'], string>> = {
  ikan: 'M-35 3C-27-10-17-16-8-17L3-31L12-13C15-11 17-8 19-4L35-19C30-7 30 8 35 21L19 7C8 22-22 20-35 3Z',
  burung: 'M-36-10L-22-15C-17-27 0-27 5-14C10-2 22-6 36-18C36 2 24 24-2 24C-20 24-26 8-22-5Z',
  perahu: 'M-35 14H35L22 32H-24ZM-5-34V9H-30ZM2-28C20-20 26-4 25 9H2Z',
  payung: 'M-35 0C-35-42 35-42 35 0C27-8 19-8 12 0L3-4V24C3 39-19 39-19 23H-12C-12 31-4 31-4 24V-4L-12 0C-19-8-27-8-35 0Z',
  keris: 'M0-36C12-25-2-17 7-8C15 0 1 6 7 13L20 12L15 22H6L9 35H-7L-6 22H-22L-17 11L-6 13C-13 5 0 0-7-8C-16-17 2-25 0-36Z',
  gunungan: 'M0-36C12-16 32-8 27 12C24 25 15 20 11 34H-11C-15 20-24 25-27 12C-32-8-12-16 0-36Z',
  daun: 'M-10 35C-14 26-15 22-14 16C-36-2-14-28 26-35C32-4 18 22-6 18C-7 24-5 28-3 34Z',
  bulan: 'M14-32A34 34 0 1 0 14 32A27 27 0 1 1 14-32Z',
  bintang: 'M0-36Q5-5 36 0Q5 5 0 36Q-5 5-36 0Q-5-5 0-36Z',
}
/** Garis rinci di atas siluet hitam. */
const DETAILS: Partial<Record<Glyph['shape'], string>> = {
  ikan: 'M-14-6Q-7 3-14 11M-23-1V0', burung: 'M-10-14V-13M0 4Q12 10 22 0', perahu: 'M-22 21H20',
  keris: 'M-13 17H11', gunungan: 'M0-14V26M0 4L-13-6M0 4L13-6M0 16L-12 8M0 16L12 8', daun: 'M-9 18Q0-8 16-24',
}

/** Garis melengkung dengan sejumlah lingkaran di tengahnya. */
function curl(loops: number) {
  const steps = 40 * loops
  const span = Math.min(62, 24 * loops + 16)
  return Array.from({ length: steps + 1 }, (_, i) => {
    // Mulai dan selesai di puncak, jadi yang tampak tepat sejumlah lingkaran utuh.
    const t = (i / steps) * loops * 2 * Math.PI - Math.PI
    const x = -span / 2 + (span * i) / steps - (loops === 1 ? 13 : 10) * Math.sin(t)
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(16 * Math.cos(t)).toFixed(1)}`
  }).join('')
}

const many = (n: number, draw: (i: number) => JSX.Element) => Array.from({ length: n }, (_, i) => draw(i))

function Ornament({ shape, solid, count = 1 }: Pick<Glyph, 'shape' | 'solid' | 'count'>) {
  const fill = solid ? INK : '#fff'
  const line = { fill: 'none', stroke: INK, strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  if (shape === 'ikal') return <path d={curl(count)} {...line} strokeWidth={5} />
  if (shape === 'bilah') return <>{many(count, (i) => <rect key={i} x={-26} y={(i - (count - 1) / 2) * 13 - 4} width={52} height={8} rx={3} fill={INK} />)}</>
  if (shape === 'bunga') {
    const width = Math.min(12, 58 / count)
    return (
      <>
        {many(count, (i) => <ellipse key={i} cy={-21} rx={width} ry={14} transform={`rotate(${(360 / count) * i})`} fill={fill} stroke={INK} strokeWidth={solid ? 0 : 3} />)}
        <circle r={9} fill={fill} stroke={INK} strokeWidth={solid ? 0 : 3} />
        {solid && <circle r={4} fill="#fff" />}
      </>
    )
  }
  if (shape === 'roda') {
    return (
      <>
        <circle r={36} fill="none" stroke={INK} strokeWidth={2.5} />
        {many(4, (i) => <path key={i} d="M-36 0H36" transform={`rotate(${45 * i})`} stroke={INK} strokeWidth={2} />)}
      </>
    )
  }
  // Seperdelapan lingkaran, dari arah atas searah jarum jam.
  if (shape === 'juring') return <path d="M0 0V-36A36 36 0 0 1 25.46-25.46Z" fill={solid ? INK : '#94a3b8'} stroke={INK} strokeWidth={2} />
  return (
    <>
      <path d={PATHS[shape]} fill={fill} stroke={INK} strokeWidth={solid ? 1.5 : 3.5} strokeLinejoin="round" />
      {DETAILS[shape] && <path d={DETAILS[shape]} {...line} stroke={solid ? '#fff' : INK} strokeWidth={4} />}
    </>
  )
}

function GlyphShape({ glyph }: { glyph: Glyph }) {
  const { shape, solid, rotate = 0, scale = 1, x = 0, y = 0, flip } = glyph
  // Garis papan 3 × 3, petaknya 28 satuan.
  if (shape === 'grid') {
    return <path d="M-42-42H42V42H-42zM-14-42V42M14-42V42M-42-14H42M-42 14H42" fill="none" stroke="#64748b" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
  }
  const style = { fill: solid ? INK : '#fff', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -scale : scale} ${scale})`}>
      {shape === 'circle' ? <circle r={RADIUS} {...style} /> : POINTS[shape] ? <polygon points={POINTS[shape]} {...style} /> : <Ornament shape={shape} solid={solid} count={glyph.count} />}
    </g>
  )
}

export function GlyphBox({ glyphs, label, className }: { glyphs: Glyph[]; label?: string; className: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {glyphs.map((g, i) => <GlyphShape key={i} glyph={g} />)}
    </svg>
  )
}

function DataTable({ head, rows }: { head?: string[]; rows: string[][] }) {
  const cell = 'border border-blue-300 px-4 py-2 text-center tabular-nums'
  return (
    <div className="mb-6 max-w-full overflow-x-auto">
      <table className="border-collapse bg-white text-base sm:text-lg">
        {head && <thead className="bg-blue-100"><tr>{head.map((h) => <th key={h} scope="col" className={`${cell} font-bold`}>{h}</th>)}</tr></thead>}
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j} className={`${cell} ${v === '?' || v === 'x' ? 'font-bold text-blue-700' : ''}`}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Tabel data, atau gambar soal figural: deret, analogi, dan matriks 3 × 3. */
export function FigureView({ figure }: { figure: Figure }) {
  if (figure.layout === 'table') return <DataTable head={figure.head} rows={figure.rows} />
  const cell = (glyphs: Glyph[] | null, i: number) => (
    <div key={i}>
      <div className={`grid h-24 w-24 place-items-center border-2 border-slate-800 bg-white sm:h-28 sm:w-28 ${figure.layout === 'matrix' ? '-mb-0.5 -mr-0.5' : ''}`}>
        {glyphs ? <GlyphBox glyphs={glyphs} className="h-full w-full" /> : <span className="text-5xl font-bold text-slate-900">?</span>}
      </div>
      {figure.layout !== 'matrix' && <p className="mt-1 text-center text-sm font-bold text-slate-700">({i + 1})</p>}
    </div>
  )
  const { layout, cells } = figure
  const label = { row: 'Rangkaian gambar', analogy: 'Dua pasang gambar', matrix: 'Matriks gambar 3 kali 3' }[layout]

  return (
    <div role="group" aria-label={label} className="mb-6">
      {layout === 'matrix' ? (
        <div className="grid w-max grid-cols-3 pb-0.5 pr-0.5">{cells.map(cell)}</div>
      ) : layout === 'analogy' ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          {[0, 2].map((start) => (
            <div key={start} className="flex items-center gap-2">
              {start > 0 && <span className="w-6 pb-6 text-center text-3xl font-bold text-slate-800">=</span>}
              {cell(cells[start], start)}
              {cell(cells[start + 1], start + 1)}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">{cells.map(cell)}</div>
      )}
    </div>
  )
}
