import type { Glyph, Question } from '../../types'
import { arrow, corner, figural, oddOneOut } from './helpers'

/** Figural HOTS: serial, analogi, ketidaksamaan, dan matriks dengan beberapa aturan sekaligus. */

const PITCH = 28
/** Petak tepi papan 3 × 3, searah jarum jam dari kiri atas. */
const EDGE = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]
const onEdge = (step: number) => {
  const [x, y] = EDGE[step % 8]
  return { x: x * PITCH, y: y * PITCH }
}
const board = (square: number, circle: number, angle: number): Glyph[] => [
  { shape: 'grid' },
  { shape: 'square', solid: true, scale: 0.38, ...onEdge(square) },
  { shape: 'circle', scale: 0.27, ...onEdge(circle) },
  { ...arrow(angle, true), scale: 0.3 },
]

/** Tiga bentuk bersarang dari luar ke dalam; `filled` adalah lapis yang dihitamkan. */
const layers = (shapes: Glyph['shape'][], filled: number, at: number): Glyph[] => [
  ...shapes.map((shape, i) => ({ shape, solid: i === filled, scale: [1.15, 0.54, 0.24][i] })),
  { ...corner(at), scale: 0.18, x: corner(at).x! * 1.04, y: corner(at).y! * 1.04 },
]

const beside = (left: Glyph, right: Glyph): Glyph[] => [{ ...left, scale: 0.54, x: -24 }, { ...right, scale: 0.54, x: 24 }]

const spun = (angle: number, flip = false): Glyph[] => {
  const rad = (angle * Math.PI) / 180
  const place = (x: number, y: number) => {
    const fx = flip ? -x : x
    return { x: fx * Math.cos(rad) - y * Math.sin(rad), y: fx * Math.sin(rad) + y * Math.cos(rad) }
  }
  return [
    { shape: 'ell', rotate: angle, flip, ...place(-6, 0) },
    { shape: 'circle', solid: true, scale: 0.2, ...place(16, -8) },
    { shape: 'square', scale: 0.24, ...place(16, -28) },
  ]
}

const SIDES = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon' } as const
type Sides = keyof typeof SIDES
const below = (count: number): Glyph[] =>
  Array.from({ length: count }, (_, i) => ({ shape: 'circle', solid: true, scale: 0.13, x: (i - (count - 1) / 2) * 15, y: 41 }))
const nestedCount = (outer: Sides, inner: Sides, count: number): Glyph[] =>
  [{ shape: SIDES[outer], y: -9, scale: 1.08 }, { shape: SIDES[inner], y: -9, scale: 0.46 }, ...below(count)]

const framed = (shape: Glyph['shape'], angle: number, count: number): Glyph[] =>
  [{ shape, y: -9, scale: 1.08 }, { ...arrow(angle, true), y: -9, scale: 0.44 }, ...below(count)]

/** Papan 3 × 3 dengan petak hitam, dibaca per baris dari kiri atas (1 = hitam). */
const tiles = (bits: string): Glyph[] => [
  ...[...bits].flatMap((b, i): Glyph[] => (b === '1' ? [{ shape: 'square', solid: true, scale: 0.582, x: ((i % 3) - 1) * PITCH, y: (Math.floor(i / 3) - 1) * PITCH }] : [])),
  { shape: 'grid' },
]
const combine = (a: string, b: string, rule: (x: boolean, y: boolean) => boolean) =>
  [...a].map((x, i) => (rule(x === '1', b[i] === '1') ? '1' : '0')).join('')
const same = (a: string, b: string) => combine(a, b, (x, y) => x === y)
const [a1, b1, a2, b2] = ['000111111', '100001111', '100101011', '001111100']
const a3 = same(a1, a2)
const b3 = same(b1, b2)
const c3 = same(a3, b3)

export const tiuFigural: Question[] = [
  figural('tiu-71', 'Setiap unsur di dalam papan bergerak dengan aturannya sendiri. Gambar yang tepat untuk mengisi tanda tanya adalah…',
    { layout: 'row', cells: [board(0, 6, 0), board(1, 4, 135), board(3, 2, 270), board(6, 0, 45), null] },
    [
      ['Persegi di tengah atas, lingkaran di kiri bawah, panah ke bawah', board(1, 6, 180)],
      ['Persegi di kanan atas, lingkaran di kiri bawah, panah ke bawah', board(2, 6, 180)],
      ['Persegi di kanan atas, lingkaran di kanan bawah, panah ke bawah', board(2, 4, 180)],
      ['Persegi di kanan atas, lingkaran di kiri bawah, panah ke kanan', board(2, 6, 90)],
      ['Persegi di kanan tengah, lingkaran di kiri bawah, panah ke bawah', board(3, 6, 180)],
    ], 'B',
    'Persegi bergerak searah jarum jam dengan langkah yang makin panjang: 1, 2, 3, lalu 4 petak, sehingga dari kiri bawah tiba di kanan atas. Lingkaran selalu mundur 2 petak berlawanan arah jarum jam, dari kiri atas ke kiri bawah. Panah berputar 135 derajat searah jarum jam, dari kanan atas menjadi ke bawah.'),
  figural('tiu-72', 'Perhatikan susunan bentuk, warna, dan letak titiknya. Gambar yang tepat untuk mengisi tanda tanya adalah…',
    { layout: 'row', cells: [
      layers(['square', 'circle', 'triangle'], 1, 0), layers(['triangle', 'square', 'circle'], 2, 1),
      layers(['circle', 'triangle', 'square'], 1, 3), layers(['square', 'circle', 'triangle'], 2, 0), null,
    ] },
    [
      ['Segitiga, persegi hitam, lingkaran, titik di kanan atas', layers(['triangle', 'square', 'circle'], 1, 1)],
      ['Segitiga, persegi, lingkaran hitam, titik di kanan bawah', layers(['triangle', 'square', 'circle'], 2, 2)],
      ['Lingkaran, segitiga hitam, persegi, titik di kanan bawah', layers(['circle', 'triangle', 'square'], 1, 2)],
      ['Segitiga, lingkaran hitam, persegi, titik di kanan bawah', layers(['triangle', 'circle', 'square'], 1, 2)],
      ['Segitiga, persegi hitam, lingkaran, titik di kanan bawah', layers(['triangle', 'square', 'circle'], 1, 2)],
    ], 'E',
    'Pada setiap langkah, bentuk terdalam pindah menjadi yang terluar dan dua bentuk lainnya masuk satu lapis. Warna hitam bergantian di lapis tengah dan lapis dalam. Titik berpindah searah jarum jam sejauh 1, 2, 1, lalu 2 sudut, sehingga dari kiri atas tiba di kanan bawah.'),
  figural('tiu-73', 'Hubungan gambar pertama dan kedua sama dengan hubungan gambar ketiga dan keempat. Gambar keempat adalah…',
    { layout: 'analogy', cells: [
      beside(arrow(0), { shape: 'ell', solid: true }), beside({ shape: 'ell', rotate: -90 }, arrow(90, true)),
      beside({ shape: 'flag', solid: true }, { shape: 'triangle' }), null,
    ] },
    [
      ['Bendera putih diputar ke kanan di sisi kiri, segitiga hitam menunjuk ke kiri di sisi kanan', beside({ shape: 'flag', rotate: 90 }, { shape: 'triangle', rotate: -90, solid: true })],
      ['Segitiga hitam menunjuk ke kanan di sisi kiri, bendera putih diputar ke kiri di sisi kanan', beside({ shape: 'triangle', rotate: 90, solid: true }, { shape: 'flag', rotate: -90 })],
      ['Segitiga putih menunjuk ke kiri di sisi kiri, bendera hitam diputar ke kanan di sisi kanan', beside({ shape: 'triangle', rotate: -90 }, { shape: 'flag', rotate: 90, solid: true })],
      ['Segitiga hitam menunjuk ke kiri di sisi kiri, bendera putih diputar ke kanan di sisi kanan', beside({ shape: 'triangle', rotate: -90, solid: true }, { shape: 'flag', rotate: 90 })],
      ['Segitiga hitam menunjuk ke kanan di sisi kiri, bendera putih diputar ke kanan di sisi kanan', beside({ shape: 'triangle', rotate: 90, solid: true }, { shape: 'flag', rotate: 90 })],
    ], 'D',
    'Ada tiga perubahan. Kedua bentuk bertukar tempat, warnanya dibalik, dan arah putarannya berlawanan: bentuk yang semula di kiri diputar 90 derajat searah jarum jam, sedangkan yang semula di kanan diputar 90 derajat berlawanan arah. Jadi segitiga hitam menunjuk ke kiri dan bendera putih diputar ke kanan.'),
  oddOneOut('tiu-74', 'Empat dari lima gambar berikut sebenarnya gambar yang sama dalam posisi berbeda. Gambar yang TIDAK sama adalah…',
    [
      ['Huruf L tercermin, miring 160 derajat', spun(160, true)],
      ['Huruf L miring 35 derajat', spun(35)],
      ['Huruf L miring 110 derajat', spun(110)],
      ['Huruf L miring 235 derajat', spun(235)],
      ['Huruf L miring 305 derajat', spun(305)],
    ], 'A',
    'Bayangkan huruf L ditegakkan. Pada gambar B, C, D, dan E, kaki L mengarah ke kanan, jadi keempatnya hanya hasil putaran. Pada gambar A kakinya mengarah ke kiri. Itu hasil pencerminan, dan pencerminan tidak bisa disamakan dengan putaran sejauh apa pun.'),
  oddOneOut('tiu-75', 'Pada empat gambar, jumlah titik ditentukan oleh jumlah sisi bentuk luar dan bentuk dalam dengan aturan yang sama. Gambar yang TIDAK mengikuti aturan itu adalah…',
    [
      ['Segi enam berisi persegi, dua titik', nestedCount(6, 4, 2)],
      ['Segi lima berisi persegi, satu titik', nestedCount(5, 4, 1)],
      ['Segi enam berisi segi lima, dua titik', nestedCount(6, 5, 2)],
      ['Segi lima berisi segitiga, dua titik', nestedCount(5, 3, 2)],
      ['Persegi berisi segitiga, satu titik', nestedCount(4, 3, 1)],
    ], 'C',
    'Jumlah titik sama dengan sisi bentuk luar dikurangi sisi bentuk dalam: 6 − 4 = 2, 5 − 4 = 1, 5 − 3 = 2, dan 4 − 3 = 1. Pada gambar C seharusnya 6 − 5 = 1 titik, tetapi titiknya dua.'),
  figural('tiu-76', 'Pada setiap baris, gambar ketiga ditentukan oleh dua gambar sebelumnya. Gambar yang tepat untuk mengisi tanda tanya adalah…',
    { layout: 'matrix', cells: [
      framed('square', 45, 4), framed('circle', 90, 1), framed('hexagon', 135, 3),
      framed('circle', 90, 3), framed('hexagon', 135, 2), framed('square', 225, 1),
      framed('hexagon', 180, 4), framed('square', 135, 2), null,
    ] },
    [
      ['Lingkaran, panah ke kanan atas, dua titik', framed('circle', 45, 2)],
      ['Segi enam, panah ke kiri atas, dua titik', framed('hexagon', 315, 2)],
      ['Lingkaran, panah ke kiri atas, tiga titik', framed('circle', 315, 3)],
      ['Lingkaran, panah ke kiri bawah, dua titik', framed('circle', 225, 2)],
      ['Lingkaran, panah ke kiri atas, dua titik', framed('circle', 315, 2)],
    ], 'E',
    'Setiap baris memuat persegi, lingkaran, dan segi enam, jadi yang kurang adalah lingkaran. Sudut panah dihitung dari arah atas searah jarum jam, dan sudut ketiga adalah jumlah dua sudut sebelumnya: 180 + 135 = 315 derajat, yaitu ke kiri atas. Jumlah titik adalah selisihnya: 4 − 2 = 2.'),
  figural('tiu-77', 'Pada setiap baris, gambar ketiga dibentuk dari dua gambar sebelumnya dengan aturan warna yang sama. Gambar yang tepat untuk mengisi tanda tanya adalah…',
    { layout: 'matrix', cells: [tiles(a1), tiles(b1), tiles(same(a1, b1)), tiles(a2), tiles(b2), tiles(same(a2, b2)), tiles(a3), tiles(b3), null] },
    ([
      ['Petak hitam jika warnanya berbeda', combine(a3, b3, (x, y) => x !== y)],
      ['Petak hitam jika warnanya sama', c3],
      ['Petak hitam jika keduanya hitam', combine(a3, b3, (x, y) => x && y)],
      ['Petak hitam jika salah satunya hitam', combine(a3, b3, (x, y) => x || y)],
      ['Petak hitam jika keduanya putih', combine(a3, b3, (x, y) => !x && !y)],
    ] as const).map(([, bits]) => [`Petak hitam nomor ${[...bits].flatMap((b, i) => (b === '1' ? [i + 1] : [])).join(', ') || 'tidak ada'}`, tiles(bits)]), 'B',
    'Bandingkan petak yang letaknya sama. Jika warnanya sama (hitam dan hitam, atau putih dan putih), petak ketiga hitam. Jika berbeda, petak ketiga putih. Jebakannya adalah menumpuk kedua gambar begitu saja, padahal dua petak putih justru menghasilkan hitam.'),
]
