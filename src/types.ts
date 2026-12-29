export type SubtestId = 'TWK' | 'TIU' | 'TKP'
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E'

export interface Glyph {
  shape:
    | 'circle' | 'triangle' | 'square' | 'pentagon' | 'hexagon' | 'arrow' | 'flag' | 'ell' | 'grid'
    // Ornamen
    | 'ikan' | 'burung' | 'perahu' | 'payung' | 'keris' | 'gunungan' | 'daun' | 'bulan' | 'bintang'
    | 'bunga' | 'ikal' | 'bilah' | 'juring' | 'roda'
  solid?: boolean
  /** Jumlah kelopak bunga, lingkaran ikal, atau bilah. */
  count?: number
  /** Derajat searah jarum jam. */
  rotate?: number
  scale?: number
  /** Geser dari tengah kotak, ke kanan dan ke bawah. */
  x?: number
  y?: number
  /** Dicerminkan kiri dan kanan sebelum diputar. */
  flip?: boolean
}

/** Gambar soal figural (sel `null` adalah tanda tanya) atau tabel data. */
export type Figure =
  | { layout: 'row' | 'analogy' | 'matrix'; cells: (Glyph[] | null)[] }
  | { layout: 'table'; head?: string[]; rows: string[][] }

interface QuestionBase {
  id: string
  topic: string
  stem: string
  options: Record<OptionKey, string>
  explanation: string
  figure?: Figure
  /** Jika ada, opsi tampil sebagai gambar dan `options` menjadi deskripsinya. */
  optionFigures?: Record<OptionKey, Glyph[]>
}

/** TWK dan TIU: satu kunci, benar 5 poin, salah atau kosong 0. */
export interface KeyedQuestion extends QuestionBase {
  subtest: 'TWK' | 'TIU'
  answer: OptionKey
}

/** TKP: setiap opsi punya bobot 1 sampai 5, kosong 0. */
export interface WeightedQuestion extends QuestionBase {
  subtest: 'TKP'
  weights: Record<OptionKey, number>
}

export type Question = KeyedQuestion | WeightedQuestion

/** Satu sesi CAT yang bisa dikerjakan. */
export interface Tryout {
  id: string
  title: string
  questionIds: string[]
  durationMin: number
}

/** Item di halaman Try out: SKD lengkap atau satu subtes. */
export interface TryoutPackage {
  id: string
  title: string
  description: string
  subtests: SubtestId[]
  tryoutIds: string[]
  updatedAt: string
}

export interface Catalog {
  packages: TryoutPackage[]
  tryouts: Tryout[]
  questions: Question[]
}

export type Answers = Record<string, OptionKey>

/** Try out yang sedang berjalan. */
export interface CatSession {
  tryoutId: string
  /** Disimpan saat sesi dibuat supaya soal tidak berubah jika katalog diperbarui. */
  questionIds: string[]
  answers: Answers
  doubtful: string[]
  /** Detik yang dihabiskan per soal. */
  timeSpent: Record<string, number>
  currentIndex: number
  remainingSec: number
  /** Waktu absolut (ISO 8601, UTC). Lihat `stampSession`. */
  startedAt: string
  lastSavedAt: string
  expiresAt: string
}

/** Try out yang sudah dikumpulkan. */
export interface Attempt {
  id: string
  tryoutId: string
  title: string
  questionIds: string[]
  answers: Answers
  doubtful: string[]
  timeSpent: Record<string, number>
  usedSec: number
  finishedAt: string
}

export interface DrillLog {
  questionId: string
  answer: OptionKey
  at: string
}

export interface UserData {
  attempts: Attempt[]
  sessions: CatSession[]
  drillLogs: DrillLog[]
  bookmarks: string[]
}
