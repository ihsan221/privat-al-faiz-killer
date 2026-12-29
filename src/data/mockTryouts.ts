import { inBank } from '../lib/bank'
import { stampSession } from '../lib/session'
import type {
  Answers, Attempt, CatSession, Catalog, OptionKey, Question, SubtestId, Tryout, TryoutPackage, UserData,
} from '../types'
import { questions } from './questions'

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E']
const SUBTESTS: SubtestId[] = ['TWK', 'TIU', 'TKP']
export const DEFAULT_DURATION_MIN = 100

const bySubtest = (s: SubtestId) => questions.filter((q) => q.subtest === s && inBank(q))
const idsOf = (items: Question[]) => items.map((q) => q.id)

const single = (id: string, title: string, questionIds: string[], durationMin = DEFAULT_DURATION_MIN): Tryout => ({
  id, title, questionIds, durationMin,
})

const tryouts: Tryout[] = [
  single('simulasi-penuh', 'Full Try Out SKD', SUBTESTS.flatMap((s) => idsOf(bySubtest(s)))),
  single('part-twk', 'Try Out TWK', idsOf(bySubtest('TWK')), 30),
  single('part-tiu', 'Try Out TIU', idsOf(bySubtest('TIU')), 35),
  single('part-tkp', 'Try Out TKP', idsOf(bySubtest('TKP')), 40),
]

/**
 * Komposisi sebelum bank soal diperluas (10 soal per subtes). Hanya untuk melanjutkan
 * sesi lama yang belum menyimpan daftar soalnya sendiri.
 */
export function legacyQuestionIds(tryoutId: string): string[] {
  const pool = (s: SubtestId) => Array.from({ length: 10 }, (_, i) => `${s.toLowerCase()}-${String(i + 1).padStart(2, '0')}`)
  const focus = SUBTESTS.find((s) => tryoutId === `part-${s.toLowerCase()}`)
  if (focus) return pool(focus)
  const offsets: Record<string, number> = { part: -1, 'bundling-3-part': 1, 'bundling-6-part': 4, 'bundling-12-part': 0 }
  const [, prefix, number] = /^(.*)-(\d+)$/.exec(tryoutId) ?? []
  if (!(prefix in offsets)) return []
  const part = offsets[prefix] + Number(number)
  return SUBTESTS.flatMap((s) => Array.from({ length: 8 }, (_, i) => pool(s)[(part * 3 + i) % 10]))
}

const pkg = (id: string, title: string, description: string, subtests: SubtestId[] = SUBTESTS): TryoutPackage =>
  ({ id, title, description, subtests, tryoutIds: [id], updatedAt: '2026-12-29' })

/** Hanya dua jenis: SKD lengkap dan per subtes. */
const packages: TryoutPackage[] = [
  pkg('simulasi-penuh', 'Full Try Out SKD', 'Komposisi dan waktu sama dengan SKD asli.'),
  pkg('part-twk', 'Try Out TWK', 'Nasionalisme sampai Bahasa Indonesia.', ['TWK']),
  pkg('part-tiu', 'Try Out TIU', 'Kemampuan verbal, numerik, dan figural.', ['TIU']),
  pkg('part-tkp', 'Try Out TKP', 'Situasi kerja dengan bobot jawaban 1 sampai 5.', ['TKP']),
]

export const catalog: Catalog = { packages, tryouts, questions }

/* ---------- Riwayat contoh ---------- */

interface SeedSpec {
  tryoutId: string
  daysAgo: number
  /** Jumlah benar yang diinginkan. */
  twk: number
  tiu: number
  /** Bobot TKP per soal, diulang sampai semua soal terisi. */
  tkp: number[]
  /** Pengali waktu, makin kecil makin cepat. */
  pace: number
}

const seedSpecs: SeedSpec[] = [
  { tryoutId: 'simulasi-penuh', daysAgo: 9, twk: 12, tiu: 13, tkp: [4, 3, 3, 4, 4, 3, 4, 3], pace: 1.08 },
  { tryoutId: 'simulasi-penuh', daysAgo: 5, twk: 16, tiu: 15, tkp: [4, 4, 3, 5, 3, 4, 4, 3], pace: 1 },
  { tryoutId: 'simulasi-penuh', daysAgo: 2, twk: 18, tiu: 17, tkp: [4, 3, 4, 4, 3, 4, 4, 4], pace: 0.92 },
  { tryoutId: 'part-tiu', daysAgo: 1, twk: 0, tiu: 20, tkp: [], pace: 0.8 },
]

/** Topik yang paling dulu dijawab salah, supaya kelemahannya konsisten antar percobaan. */
const HARD_TOPICS = ['Analitis', 'Bela Negara', 'Soal Cerita', 'Deret Angka', 'Konsensus Kebangsaan', 'Integritas']
const BASE_SECONDS: Record<SubtestId, number> = { TWK: 38, TIU: 66, TKP: 42 }

const difficulty = (q: Question) => {
  const i = HARD_TOPICS.indexOf(q.topic)
  return i === -1 ? HARD_TOPICS.length : i
}

function daysBefore(now: Date, days: number, hour: number) {
  const d = new Date(now)
  d.setDate(d.getDate() - days)
  d.setHours(hour, 15, 0, 0)
  return d.toISOString()
}

const wrongOption = (answer: OptionKey, n: number) =>
  OPTION_KEYS.filter((k) => k !== answer)[n % 4]

function seedAttempt(spec: SeedSpec, now: Date): Attempt {
  const tryout = tryouts.find((t) => t.id === spec.tryoutId)!
  const items = tryout.questionIds.map((id) => questions.find((q) => q.id === id)!)
  const answers: Answers = {}
  const timeSpent: Record<string, number> = {}
  const doubtful: string[] = []

  for (const s of ['TWK', 'TIU'] as const) {
    const pool = items.filter((q) => q.subtest === s)
    const wrongCount = pool.length - (s === 'TWK' ? spec.twk : spec.tiu)
    const wrong = new Set([...pool].sort((a, b) => difficulty(a) - difficulty(b)).slice(0, wrongCount).map((q) => q.id))
    pool.forEach((q, i) => {
      if (q.subtest === 'TKP') return
      answers[q.id] = wrong.has(q.id) ? wrongOption(q.answer, i) : q.answer
      if (wrong.has(q.id) && i % 2 === 0) doubtful.push(q.id)
    })
  }
  items.filter((q) => q.subtest === 'TKP').forEach((q, i) => {
    if (q.subtest === 'TKP') answers[q.id] = OPTION_KEYS.find((k) => q.weights[k] === spec.tkp[i % spec.tkp.length])!
  })
  items.forEach((q, i) => {
    timeSpent[q.id] = Math.round(BASE_SECONDS[q.subtest] * spec.pace * (0.6 + ((i * 7) % 9) / 10))
  })

  return {
    id: `contoh-${spec.tryoutId}-${spec.daysAgo}`,
    tryoutId: tryout.id,
    title: tryout.title,
    questionIds: tryout.questionIds,
    answers,
    doubtful,
    timeSpent,
    usedSec: Object.values(timeSpent).reduce((a, b) => a + b, 0),
    finishedAt: daysBefore(now, spec.daysAgo, 19),
  }
}

function seedSession(now: Date): CatSession {
  const tryout = tryouts.find((t) => t.id === 'part-twk')!
  const answered = tryout.questionIds.slice(0, 9)
  const answers: Answers = {}
  const timeSpent: Record<string, number> = {}
  answered.forEach((id, i) => {
    const q = questions.find((x) => x.id === id)!
    if (q.subtest !== 'TKP' && i !== 5) answers[id] = i === 3 ? wrongOption(q.answer, 1) : q.answer
    timeSpent[id] = 35 + ((i * 11) % 40)
  })
  const used = Object.values(timeSpent).reduce((a, b) => a + b, 0)
  const at = daysBefore(now, 1, 20)
  return stampSession({
    tryoutId: tryout.id,
    questionIds: tryout.questionIds,
    answers,
    doubtful: [answered[3], answered[7]],
    timeSpent,
    currentIndex: 9,
    remainingSec: tryout.durationMin * 60 - used,
    startedAt: at,
  }, new Date(at))
}

export function createSeedUserData(now = new Date()): UserData {
  return {
    attempts: seedSpecs.map((s) => seedAttempt(s, now)),
    sessions: [seedSession(now)],
    drillLogs: ['tiu-47', 'tiu-44', 'twk-45'].map((questionId) => {
      const q = questions.find((x) => x.id === questionId)!
      return {
        questionId,
        answer: q.subtest === 'TKP' ? 'A' : questionId === 'tiu-44' ? wrongOption(q.answer, 0) : q.answer,
        at: daysBefore(now, 3, 18),
      }
    }),
    bookmarks: ['tiu-44', 'tiu-54', 'twk-45'],
  }
}
