import type { Figure, Glyph, KeyedQuestion, OptionKey, WeightedQuestion } from '../../types'

const KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E']

const toOptions = <T>(items: T[]) => {
  if (items.length !== KEYS.length) throw new Error('Setiap soal harus punya lima opsi')
  return Object.fromEntries(KEYS.map((k, i) => [k, items[i]])) as Record<OptionKey, T>
}

export const keyed = (
  id: string, subtest: 'TWK' | 'TIU', topic: string, stem: string,
  options: string[], answer: OptionKey, explanation: string,
): KeyedQuestion => ({ id, subtest, topic, stem, options: toOptions(options), answer, explanation })

/** Opsi TKP ditulis sebagai pasangan [teks, bobot]. */
export const weighted = (
  id: string, topic: string, stem: string, options: [string, number][], explanation: string,
): WeightedQuestion => ({
  id, subtest: 'TKP', topic, stem, explanation,
  options: toOptions(options.map(([text]) => text)),
  weights: toOptions(options.map(([, weight]) => weight)),
})

/** Opsi figural ditulis sebagai pasangan [deskripsi untuk pembaca layar, gambar]. */
export const figural = (
  id: string, stem: string, figure: Figure, options: [string, Glyph[]][], answer: OptionKey, explanation: string,
): KeyedQuestion => ({
  ...keyed(id, 'TIU', 'Figural', stem, options.map(([text]) => text), answer, explanation),
  figure,
  optionFigures: toOptions(options.map(([, glyphs]) => glyphs)),
})

/** Soal ketidaksamaan: gambarnya hanya ada di opsi. */
export const oddOneOut = (id: string, stem: string, options: [string, Glyph[]][], answer: OptionKey, explanation: string): KeyedQuestion => {
  const { figure: _none, ...question } = figural(id, stem, { layout: 'row', cells: [] }, options, answer, explanation)
  return question
}

export const arrow = (rotate: number, solid = false): Glyph => ({ shape: 'arrow', rotate, solid })

/** Bentuk kosong berisi bentuk kecil yang terisi. */
export const nested = (outer: Glyph['shape'], inner: Glyph['shape']): Glyph[] => [
  { shape: outer },
  { shape: inner, scale: 0.4, solid: true },
]

/** Satu sampai tiga bentuk yang sama, berjajar. */
export const copies = (shape: Glyph['shape'], count: number, solid = false): Glyph[] =>
  Array.from({ length: count }, (_, i) => ({ shape, solid, scale: 0.36, x: (i - (count - 1) / 2) * 30 }))

/** Titik di sudut kotak, dihitung searah jarum jam dari kiri atas. */
export const corner = (step: number): Glyph => {
  const [x, y] = [[-36, -36], [36, -36], [36, 36], [-36, 36]][step % 4]
  return { shape: 'circle', solid: true, scale: 0.2, x, y }
}

const DOTS = [[], [[0, 0]], [[-9, 2], [9, 2]], [[0, -8], [-9, 8], [9, 8]], [[-7, -5], [7, -5], [-7, 8], [7, 8]]]
/** Satu sampai empat titik di tengah bentuk. */
export const dots = (count: number, solid = true, scale = 0.13): Glyph[] =>
  DOTS[count].map(([x, y]) => ({ shape: 'circle', solid, scale, x, y }))

export const mirror = (glyphs: Glyph[]): Glyph[] =>
  glyphs.map((g) => ({ ...g, x: -(g.x ?? 0), rotate: -(g.rotate ?? 0), flip: !g.flip }))
export const invert = (glyphs: Glyph[]): Glyph[] => glyphs.map((g) => ({ ...g, solid: !g.solid }))
/** Memutar seluruh gambar 90 derajat searah jarum jam. */
export const turn = (glyphs: Glyph[]): Glyph[] =>
  glyphs.map((g) => ({ ...g, x: -(g.y ?? 0), y: g.x ?? 0, rotate: (g.rotate ?? 0) + 90 }))

/** Memutar seluruh gambar sejumlah derajat searah jarum jam. */
export const spin = (glyphs: Glyph[], angle: number): Glyph[] => {
  const rad = (angle * Math.PI) / 180
  const round = (n: number) => Math.round(n * 100) / 100
  return glyphs.map((g) => {
    const [x, y] = [g.x ?? 0, g.y ?? 0]
    return { ...g, x: round(x * Math.cos(rad) - y * Math.sin(rad)), y: round(x * Math.sin(rad) + y * Math.cos(rad)), rotate: ((g.rotate ?? 0) + angle) % 360 }
  })
}

export const withTable = (question: KeyedQuestion, head: string[] | undefined, rows: string[][]): KeyedQuestion =>
  ({ ...question, figure: { layout: 'table', ...(head && { head }), rows } })
