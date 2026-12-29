import type { Glyph, OptionKey, Question } from '../../types'
import { figural, invert, mirror, oddOneOut, spin } from './helpers'

/**
 * Figural bergaya ornamen dengan susunan 2 serial, 2 analogi, 2 ketidaksamaan, dan 3 matriks.
 * Setiap unsur punya aturan sendiri, dan tanda tanya tidak selalu di akhir.
 */

type Option = [string, Glyph[]]
const LOOK = 'Perhatikan gambar berikut!'
const FILL = `${LOOK} Gambar yang tepat untuk mengisi tanda tanya adalah…`
const ODD = `${LOOK} Gambar yang TIDAK memiliki pola yang sama adalah…`

/** Menyisipkan jawaban benar di antara empat pengecoh. */
const place = (key: OptionKey, right: Option, wrong: Option[]): Option[] => {
  const options = [...wrong]
  options.splice('ABCDE'.indexOf(key), 0, right)
  return options
}

// 78: tiga unsur berpindah dan berubah dengan aturan sendiri.
const CORNERS = [[-32, -32], [32, -32], [32, 32], [-32, 32]]
const MIDDLES = [[0, -34], [34, 0], [0, 34], [-34, 0]]
const orbit = (fish: number, angle: number, umbrella: number, solid: boolean, flip: boolean): Glyph[] => [
  { shape: 'ikan', solid: true, scale: 0.42, rotate: angle, x: CORNERS[fish % 4][0], y: CORNERS[fish % 4][1] },
  { shape: 'payung', solid, scale: 0.38, x: MIDDLES[umbrella % 4][0], y: MIDDLES[umbrella % 4][1] },
  { shape: 'burung', solid: true, scale: 0.44, flip },
]
const orbitStep = (n: number) => orbit(n, 90 * n, 1 + 3 * n, n % 2 === 0, n % 2 === 1)

// 79: empat unsur dengan irama perubahan berbeda.
const garden = (petals: number, loops: number, bars: number, angle: number): Glyph[] => [
  { shape: 'bunga', solid: true, count: petals, scale: 0.6, x: -24, y: -24 },
  { shape: 'ikal', count: loops, scale: 0.62, x: 24, y: -24 },
  { shape: 'bilah', count: bars, scale: 0.55, x: -24, y: 24 },
  { shape: 'daun', solid: true, scale: 0.58, rotate: angle, x: 24, y: 24 },
]

// 80: empat unsur di empat sudut, dari kiri atas searah jarum jam.
const SPOTS = [[-23, -23], [23, -23], [23, 23], [-23, 23]]
const quarters = (items: Glyph[]): Glyph[] => items.map((g, i) => ({ scale: 0.56, ...g, x: SPOTS[i][0], y: SPOTS[i][1] }))
/** Berpindah satu sudut searah jarum jam; tiap sudut asal memberi perubahan sendiri. */
const relay = ([a, b, c, d]: Glyph[]): Glyph[] => [
  { ...d, flip: !d.flip }, { ...a, rotate: (a.rotate ?? 0) + 90 }, { ...b, solid: !b.solid }, { ...c, rotate: (c.rotate ?? 0) + 180 },
]
const relayFrom: Glyph[] = [{ shape: 'keris', solid: true }, { shape: 'gunungan' }, { shape: 'payung', solid: true }, { shape: 'burung', solid: true }]
const relayTo: Glyph[] = [{ shape: 'perahu', solid: true }, { shape: 'bulan', solid: true }, { shape: 'daun' }, { shape: 'ikan', solid: true }]
const relayed = relay(relayTo)
const swapAt = (i: number, change: Partial<Glyph>) => relayed.map((g, n) => (n === i ? { ...g, ...change } : g))

// 81: satu gambar besar, satu ornamen, dan bilah.
const stage = (big: Glyph, small: Glyph, bars: number): Glyph[] => [
  { scale: 0.85, x: -14, y: -14, ...big }, { scale: 0.45, x: 32, y: -26, ...small }, { shape: 'bilah', count: bars, scale: 0.45, x: 30, y: 30 },
]
/** Dicerminkan kiri dan kanan, warna gambar besar dibalik, dan bilah bertambah satu. */
const restage = (glyphs: Glyph[], bars = 1): Glyph[] =>
  mirror(glyphs).map((g, i) => (i === 0 ? { ...g, solid: !g.solid } : i === 2 ? { ...g, count: (g.count ?? 1) + bars } : g))
const stageA = stage({ shape: 'perahu', solid: true }, { shape: 'bulan', solid: true }, 2)
const stageB = stage({ shape: 'burung', solid: true }, { shape: 'daun', solid: true }, 3)
const stageD = restage(stageB)

// 82: satu perahu dikelilingi tiga ornamen.
const harbour = (swap: boolean): Glyph[] => [
  { shape: 'perahu', solid: true, scale: 0.62, x: -5, y: 5 },
  { shape: 'bunga', solid: true, count: 5, scale: 0.36, x: -30, y: -20 },
  { shape: swap ? 'bulan' : 'bintang', solid: true, scale: 0.36, x: 24, y: -28 },
  { shape: swap ? 'bintang' : 'bulan', solid: true, scale: 0.36, x: 34, y: 6 },
]

// 83: jumlah kelopak sama dengan jumlah bilah ditambah jumlah lingkaran ikal.
const counted = (petals: number, bars: number, loops: number, angle: number): Glyph[] => [
  { shape: 'bunga', solid: true, count: petals, scale: 0.82, x: -18, y: -16, rotate: angle },
  { shape: 'ikal', count: loops, scale: 0.56, x: -20, y: 32 },
  { shape: 'bilah', count: bars, scale: 0.56, x: 31, y: 5 },
]

// 84: tiga adegan, masing-masing dengan perubahan sendiri dari baris ke baris.
const reef: Glyph[] = [
  { shape: 'ikan', solid: true, scale: 0.72, x: -8, y: -12 }, { shape: 'bintang', solid: true, scale: 0.34, x: 32, y: 28 },
  { shape: 'ikal', count: 2, scale: 0.55, x: -16, y: 30 },
]
const palace: Glyph[] = [
  { shape: 'gunungan', solid: true, scale: 0.8, x: -14, y: 4 }, { shape: 'keris', solid: true, scale: 0.55, x: 28, y: 14 }, { shape: 'bulan', scale: 0.36, x: 26, y: -28 },
]
const shore: Glyph[] = [
  { shape: 'payung', solid: true, scale: 0.72, x: 10, y: -8 }, { shape: 'burung', solid: true, scale: 0.45, x: -28, y: -24 }, { shape: 'bilah', count: 2, scale: 0.5, x: -26, y: 30 },
]

// 85: ornamen sudut dan jumlah lingkaran ikal digabung.
const ornamentAt: Glyph[] = [
  { shape: 'bintang', solid: true, scale: 0.42, x: -31, y: -31 }, { shape: 'daun', solid: true, scale: 0.44, x: 31, y: -31 },
  { shape: 'ikan', solid: true, scale: 0.42, x: -30, y: 32 }, { shape: 'bulan', solid: true, scale: 0.42, x: 32, y: 32 },
]
const sampler = (slots: string, loops: number): Glyph[] => [
  ...ornamentAt.filter((_, i) => slots[i] === '1'), { shape: 'ikal', count: loops, scale: 0.66 },
]

// 86: dua juring bergerak berlawanan arah dan bintang di tengah.
const wheel = (black: number, gray: number, star: boolean): Glyph[] => [
  { shape: 'juring', rotate: (gray % 8) * 45, scale: 1.22 }, { shape: 'juring', solid: true, rotate: (black % 8) * 45, scale: 1.22 },
  { shape: 'roda', scale: 1.22 }, { shape: 'circle', scale: 0.5 }, { shape: 'bintang', solid: star, scale: 0.38 },
]
const wheelAt = (row: number, col: number) => wheel(3 * col + row, 20 - 2 * col - 2 * row, (row + col) % 2 === 0)

export const tiuOrnamen: Question[] = [
  figural('tiu-78', FILL, { layout: 'row', cells: [orbitStep(0), orbitStep(1), null, orbitStep(3), orbitStep(4)] },
    place('E', ['Ikan terbalik di kanan bawah, payung hitam di kiri, burung menghadap ke kiri', orbitStep(2)], [
      ['Ikan tegak di kanan bawah, payung hitam di kiri, burung menghadap ke kiri', orbit(2, 0, 3, true, false)],
      ['Ikan terbalik di kanan bawah, payung hitam di bawah, burung menghadap ke kiri', orbit(2, 180, 2, true, false)],
      ['Ikan terbalik di kanan bawah, payung putih di kiri, burung menghadap ke kiri', orbit(2, 180, 3, false, false)],
      ['Ikan terbalik di kanan bawah, payung hitam di kiri, burung menghadap ke kanan', orbit(2, 180, 3, true, true)],
    ]), 'E',
    'Ikan berpindah satu sudut searah jarum jam sambil berputar 90 derajat, jadi pada gambar (3) ikan ada di kanan bawah dan terbalik. Payung berpindah satu sisi berlawanan arah jarum jam (kanan, atas, kiri, bawah) dengan warna hitam dan putih bergantian, jadi payung hitam ada di kiri. Burung dicerminkan pada setiap langkah, jadi kembali menghadap ke kiri seperti gambar (1).'),
  figural('tiu-79', FILL, { layout: 'row', cells: [garden(3, 1, 1, 0), garden(4, 2, 3, 45), garden(5, 3, 2, 90), garden(6, 1, 4, 135), garden(7, 2, 3, 180), null] },
    place('A', ['Delapan kelopak, tiga lingkaran ikal, lima bilah, daun berputar 225 derajat', garden(8, 3, 5, 225)], [
      ['Delapan kelopak, satu lingkaran ikal, lima bilah, daun berputar 225 derajat', garden(8, 1, 5, 225)],
      ['Delapan kelopak, tiga lingkaran ikal, dua bilah, daun berputar 225 derajat', garden(8, 3, 2, 225)],
      ['Delapan kelopak, tiga lingkaran ikal, lima bilah, daun berputar 270 derajat', garden(8, 3, 5, 270)],
      ['Enam kelopak, tiga lingkaran ikal, lima bilah, daun berputar 225 derajat', garden(6, 3, 5, 225)],
    ]), 'A',
    'Setiap unsur punya irama sendiri. Kelopak bunga bertambah satu: 3, 4, 5, 6, 7, lalu 8. Lingkaran pada garis ikal berulang 1, 2, 3, 1, 2, lalu 3. Bilah bertambah dua lalu berkurang satu: 1, 3, 2, 4, 3, lalu 5. Daun berputar 45 derajat searah jarum jam pada setiap langkah.'),
  figural('tiu-80', FILL, { layout: 'analogy', cells: [quarters(relayFrom), quarters(relay(relayFrom)), quarters(relayTo), null] },
    place('D', ['Ikan menghadap ke kanan, perahu miring ke kanan, bulan putih, daun terbalik', quarters(relayed)], [
      ['Ikan menghadap ke kiri, perahu miring ke kanan, bulan putih, daun terbalik', quarters(swapAt(0, { flip: false }))],
      ['Ikan menghadap ke kanan, perahu miring ke kiri, bulan putih, daun terbalik', quarters(swapAt(1, { rotate: -90 }))],
      ['Ikan menghadap ke kanan, perahu miring ke kanan, bulan hitam, daun terbalik', quarters(swapAt(2, { solid: true }))],
      ['Ikan menghadap ke kanan, perahu miring ke kanan, bulan putih, daun tegak', quarters(swapAt(3, { rotate: 0 }))],
    ]), 'D',
    'Keempat unsur berpindah satu sudut searah jarum jam, dan perubahannya bergantung pada sudut asalnya. Unsur dari kiri atas diputar 90 derajat searah jarum jam, dari kanan atas berganti warna, dari kanan bawah diputar 180 derajat, dan dari kiri bawah dicerminkan. Pada gambar (4), perahu diputar 90 derajat, bulan menjadi putih, daun terbalik, dan ikan menghadap ke kanan.'),
  figural('tiu-81', FILL, { layout: 'analogy', cells: [stageA, restage(stageA), null, stageD] },
    place('E', ['Burung hitam menghadap ke kiri di sisi kiri, daun di kanan atas, tiga bilah', stageB], [
      ['Burung putih menghadap ke kiri di sisi kiri, daun di kanan atas, tiga bilah', stageB.map((g, i) => (i === 0 ? { ...g, solid: false } : g))],
      ['Burung hitam menghadap ke kiri di sisi kiri, daun di kanan atas, lima bilah', stageB.map((g, i) => (i === 2 ? { ...g, count: 5 } : g))],
      ['Burung hitam menghadap ke kanan di sisi kanan, daun di kiri atas, tiga bilah', restage(stageB, 0)
        .map((g, i) => (i === 0 ? { ...g, solid: true } : g))],
      ['Burung hitam menghadap ke kiri di sisi kiri, daun tercermin di kanan atas, tiga bilah', stageB.map((g, i) => (i === 1 ? { ...g, flip: true } : g))],
    ]), 'E',
    'Yang dicari adalah gambar (3), jadi aturannya diterapkan mundur. Dari (1) ke (2), seluruh gambar dicerminkan kiri dan kanan, gambar besar berganti warna, dan bilah bertambah satu. Maka dari (4) ke (3), gambar dicerminkan lagi, burung putih menjadi hitam, dan empat bilah berkurang menjadi tiga.'),
  oddOneOut('tiu-82', ODD, place('D', ['Perahu dengan bintang dan bulan tertukar, diputar 250 derajat', spin(harbour(true), 250)], [
    ['Perahu dengan tiga ornamen, diputar 40 derajat', spin(harbour(false), 40)],
    ['Perahu dengan tiga ornamen, diputar 160 derajat', spin(harbour(false), 160)],
    ['Perahu dengan tiga ornamen, diputar 295 derajat', spin(harbour(false), 295)],
    ['Perahu dengan tiga ornamen, diputar 100 derajat', spin(harbour(false), 100)],
  ]), 'D',
    'Putar setiap gambar sampai perahunya tegak. Pada gambar A, B, C, dan E, urutan ornamen searah jarum jam adalah bunga, bintang, lalu bulan. Pada gambar D, bintang dan bulan bertukar tempat, jadi gambarnya tidak bisa disamakan dengan yang lain lewat putaran.'),
  oddOneOut('tiu-83', ODD, place('B', ['Enam kelopak, tiga bilah, dua lingkaran ikal', counted(6, 3, 2, 10)], [
    ['Lima kelopak, dua bilah, tiga lingkaran ikal', counted(5, 2, 3, 0)],
    ['Enam kelopak, lima bilah, satu lingkaran ikal', counted(6, 5, 1, 20)],
    ['Tujuh kelopak, empat bilah, tiga lingkaran ikal', counted(7, 4, 3, 0)],
    ['Tiga kelopak, satu bilah, dua lingkaran ikal', counted(3, 1, 2, 30)],
  ]), 'B',
    'Jumlah kelopak sama dengan jumlah bilah ditambah jumlah lingkaran pada garis ikal: 2 + 3 = 5, 5 + 1 = 6, 4 + 3 = 7, dan 1 + 2 = 3. Pada gambar B, 3 + 2 = 5, tetapi kelopaknya enam.'),
  figural('tiu-84', FILL, { layout: 'matrix', cells: [
    shore, palace, reef,
    mirror(palace), spin(reef, 90), invert(shore),
    null, shore, palace,
  ] },
    place('A', ['Ikan terbalik, diputar 180 derajat', spin(reef, 180)], [
      ['Ikan seperti pada baris pertama', reef],
      ['Ikan diputar 270 derajat', spin(reef, 270)],
      ['Ikan dicerminkan atas dan bawah', spin(mirror(reef), 180)],
      ['Ikan terbalik dengan bintang putih', spin(reef, 180).map((g, i) => (i === 1 ? { ...g, solid: false } : g))],
    ]), 'A',
    'Ada tiga kelompok gambar yang letaknya bergeser satu kolom ke kiri pada setiap baris, dan setiap kelompok punya perubahan sendiri. Gunungan dicerminkan lalu kembali. Payung berganti warna lalu kembali. Ikan diputar 90 derajat searah jarum jam pada setiap baris: 0, 90, lalu 180 derajat. Jadi kotak kosong berisi gambar ikan yang diputar 180 derajat, bukan yang dicerminkan.'),
  figural('tiu-85', FILL, { layout: 'matrix', cells: [
    sampler('1100', 1), sampler('1010', 3), sampler('0110', 2),
    sampler('1011', 1), null, sampler('0110', 1),
    sampler('0101', 2), sampler('1000', 3), sampler('1101', 1),
  ] },
    place('C', ['Bintang, daun, dan bulan dengan dua lingkaran ikal', sampler('1101', 2)], [
      ['Bintang, daun, ikan, dan bulan dengan dua lingkaran ikal', sampler('1111', 2)],
      ['Ikan saja dengan dua lingkaran ikal', sampler('0010', 2)],
      ['Bintang, daun, dan bulan dengan satu lingkaran ikal', sampler('1101', 1)],
      ['Bintang dan bulan dengan dua lingkaran ikal', sampler('1001', 2)],
    ]), 'C',
    'Kolom tengah adalah gabungan kolom kiri dan kanan. Ornamen yang ada di kedua sisi saling menghapus, sedangkan yang hanya ada di satu sisi tetap muncul. Pada baris kedua, ikan ada di kiri dan kanan sehingga hilang, dan tersisa bintang, daun, dan bulan. Jumlah lingkaran pada garis ikal dijumlahkan: 1 + 1 = 2.'),
  figural('tiu-86', FILL, { layout: 'matrix', cells: [
    wheelAt(0, 0), wheelAt(0, 1), wheelAt(0, 2), wheelAt(1, 0), wheelAt(1, 1), null, wheelAt(2, 0), wheelAt(2, 1), wheelAt(2, 2),
  ] },
    place('E', ['Juring hitam ke-8, juring abu-abu ke-7, bintang putih', wheelAt(1, 2)], [
      ['Juring hitam ke-8, juring abu-abu ke-7, bintang hitam', wheel(7, 6, true)],
      ['Juring hitam ke-7, juring abu-abu ke-8, bintang putih', wheel(6, 7, false)],
      ['Juring hitam ke-8, juring abu-abu ke-3, bintang putih', wheel(7, 2, false)],
      ['Juring hitam ke-6, juring abu-abu ke-7, bintang putih', wheel(5, 6, false)],
    ]), 'E',
    'Dari kiri ke kanan, juring hitam maju 3 bagian searah jarum jam dan juring abu-abu mundur 2 bagian. Warna bintang bergantian hitam dan putih pada setiap kotak. Dari gambar di kiri tanda tanya, juring hitam maju dari bagian ke-5 ke bagian ke-8, juring abu-abu mundur dari bagian ke-1 ke bagian ke-7, dan bintangnya putih.'),
]
