import { inBank } from './bank'
import type { OptionKey, Question, SubtestId, UserData } from '../types'
import { dayKey, getQuestionStatus, type TopicRow } from './analytics'
import { isCorrect, pointsFor, scoreAttempt, SUBTEST_ORDER } from './scoring'

/**
 * XP, level, misi, dan lencana. Semuanya dihitung dari riwayat jawaban,
 * jadi tidak ada data tambahan yang disimpan dan skor SKD tidak tersentuh.
 */

export const DAILY_GOAL = 100
const TRYOUT_BONUS = 50
export const QUEST_BONUS = 20

/** 2 XP per poin; jawaban salah tetap dapat 2 XP karena sudah mencoba. */
export const xpFor = (q: Question, answer?: OptionKey) => (answer ? Math.max(2, pointsFor(q, answer) * 2) : 0)

/** Level butuh dua hal sekaligus: XP (rajin latihan) dan rata-rata nilai 0 sampai 100 (jago). */
export const RANKS = [
  { title: 'Pemula', quip: 'Baru buka buku, sudah cari camilan.', xp: 0, average: 0 },
  { title: 'Anak Bawang', quip: 'Ikut main dulu, jagonya nyusul.', xp: 200, average: 45 },
  { title: 'Mulai Nyambung', quip: 'Lampunya nyala, walau masih kedip-kedip.', xp: 600, average: 55 },
  { title: 'Lumayan Jago', quip: 'Soal gampang sudah nggak berani macam-macam.', xp: 1300, average: 62 },
  { title: 'Jagoan', quip: 'Datang, baca soal, langsung beres.', xp: 2500, average: 70 },
  { title: 'Suhu', quip: 'Soal HOTS malah dianggap pemanasan.', xp: 4500, average: 76 },
  { title: 'Sepuh', quip: 'Lihat opsinya saja sudah tahu jebakannya.', xp: 7000, average: 82 },
  { title: 'Puh Sepuh', quip: 'Ajarin dong, puh.', xp: 10000, average: 88 },
]

/** Banyaknya jawaban terakhir yang dirata-rata, setara tiga full try out. */
const AVERAGE_WINDOW = 330

/** Level tertinggi yang kedua syaratnya terpenuhi. Bisa turun kalau nilainya turun. */
export function rankFor(xp: number, average: number) {
  const blocked = RANKS.findIndex((r) => xp < r.xp || average < r.average)
  const index = blocked === -1 ? RANKS.length - 1 : blocked - 1
  const { title, quip } = RANKS[index]
  return { index, title, quip, xp, average, next: RANKS[index + 1] as (typeof RANKS)[number] | undefined }
}

export type Rank = ReturnType<typeof rankFor>

interface Day {
  date: Date
  xp: number
  correct: number
  answered: Record<SubtestId, number>
}

const emptyDay = (date: Date): Day => ({ date, xp: 0, correct: 0, answered: { TWK: 0, TIU: 0, TKP: 0 } })

const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)

export interface Quest {
  title: string
  value: number
  goal: number
  done: boolean
  to: string
}

/** Tiga misi per hari. Subtesnya bergilir. */
function questsFor(day: Day): Quest[] {
  const subtest = SUBTEST_ORDER[dayNumber(day.date) % 3]
  return [
    { title: `Kumpulkan ${DAILY_GOAL} XP`, value: day.xp, goal: DAILY_GOAL, to: '/drill?status=belum' },
    { title: 'Jawab 10 soal dengan tepat', value: day.correct, goal: 10, to: '/drill?status=salah' },
    { title: `Kerjakan 8 soal ${subtest}`, value: day.answered[subtest], goal: 8, to: `/drill?subtes=${subtest}` },
  ].map((q) => ({ ...q, value: Math.min(q.value, q.goal), done: q.value >= q.goal }))
}

export interface Medal {
  id: string
  title: string
  detail: string
  value: number
  goal: number
  done: boolean
}

export function buildGame(user: UserData, questions: Question[], now = new Date()) {
  const byId = new Map(questions.map((q) => [q.id, q]))
  const days = new Map<string, Day>()
  const dayOf = (iso: string) => {
    const date = new Date(iso)
    const key = dayKey(date)
    const day = days.get(key) ?? emptyDay(date)
    days.set(key, day)
    return day
  }

  const events = [
    ...user.attempts.map((a) => ({ at: a.finishedAt, items: a.questionIds.map((id) => ({ id, answer: a.answers[id] as OptionKey | undefined })) })),
    ...user.drillLogs.map((d) => ({ at: d.at, items: [{ id: d.questionId, answer: d.answer as OptionKey | undefined }] })),
  ].sort((a, b) => a.at.localeCompare(b.at))

  const results: number[] = []
  let run = 0
  let bestRun = 0
  let answered = 0
  for (const { at, items } of events) {
    const day = dayOf(at)
    // Soal kosong bernilai 0, kecuali di try out yang ditinggal sebelum separuh jalan.
    const countBlank = items.filter((x) => x.answer).length * 2 >= items.length
    for (const { id, answer } of items) {
      const q = byId.get(id)
      if (q && (answer || countBlank)) results.push(answer ? pointsFor(q, answer) / 5 : 0)
      if (!q || !answer) continue
      const correct = isCorrect(q, answer)
      day.xp += xpFor(q, answer)
      day.answered[q.subtest]++
      answered++
      if (correct) day.correct++
      run = correct ? run + 1 : 0
      bestRun = Math.max(bestRun, run)
    }
  }
  for (const a of user.attempts) {
    // Bonus hanya untuk try out yang sungguh dikerjakan.
    if (Object.keys(a.answers).length * 2 >= a.questionIds.length) dayOf(a.finishedAt).xp += TRYOUT_BONUS
  }

  const bonus = [...days.values()].reduce((sum, d) => sum + questsFor(d).filter((q) => q.done).length * QUEST_BONUS, 0)
  const xp = [...days.values()].reduce((sum, d) => sum + d.xp, 0) + bonus
  const recent = results.slice(-AVERAGE_WINDOW)
  const average = recent.length ? Math.floor((recent.reduce((a, b) => a + b, 0) / recent.length) * 100 + 1e-9) : 0
  const today = days.get(dayKey(now)) ?? emptyDay(now)

  let longest = 0
  let streak = 0
  let last = NaN
  for (const n of [...days.values()].map((d) => dayNumber(d.date)).sort((a, b) => a - b)) {
    streak = n === last + 1 ? streak + 1 : 1
    longest = Math.max(longest, streak)
    last = n
  }

  const scores = user.attempts.map((a) => ({ a, score: scoreAttempt(a, questions) }))
  const bestTotal = Math.max(0, ...scores.filter((s) => s.score.isFull).map((s) => s.score.total))
  const medal = (id: string, title: string, detail: string, value: number, goal: number): Medal =>
    ({ id, title, detail, value: Math.min(value, goal), goal, done: value >= goal })

  return {
    xp,
    today: today.xp,
    rank: rankFor(xp, average),
    quests: questsFor(today),
    medals: [
      medal('mulai', 'Absen pertama', 'Selesaikan satu try out', user.attempts.length, 1),
      medal('lolos', 'Tembus batas', 'Lolos ambang di ketiga subtes', scores.filter((s) => s.score.isFull && s.score.passed).length, 1),
      medal('api3', 'Api kecil', 'Latihan 3 hari berturut-turut', longest, 3),
      medal('api7', 'Seminggu penuh', 'Latihan 7 hari berturut-turut', longest, 7),
      medal('jitu', 'Jitu', '10 jawaban tepat beruntun', bestRun, 10),
      medal('seratus', 'Seratus soal', 'Jawab 100 soal', answered, 100),
      medal('tuntas', 'Khatam', 'Coba semua soal di bank', getQuestionStatus(user, questions).answered.size, questions.filter(inBank).length),
      medal('maraton', 'Maraton', 'Selesaikan Full Try Out SKD 110 soal', user.attempts.filter((a) => a.tryoutId === 'simulasi-penuh').length, 1),
      medal('empat', 'Kelas 400', 'Raih skor 400 dari 550', bestTotal, 400),
      medal('api30', 'Sebulan membara', 'Latihan 30 hari berturut-turut', longest, 30),
    ],
  }
}

export type GameData = ReturnType<typeof buildGame>

/** Perbedaan keadaan sebelum dan sesudah satu sesi latihan. */
export function compareGame(before: GameData, after: GameData) {
  const had = new Set(before.medals.filter((b) => b.done).map((b) => b.id))
  return {
    gained: after.xp - before.xp,
    rank: after.rank,
    /** Positif kalau naik level, negatif kalau turun. */
    step: after.rank.index - before.rank.index,
    medals: after.medals.filter((b) => b.done && !had.has(b.id)),
  }
}

export type Reward = ReturnType<typeof compareGame>

/** Hadiah dari satu try out, dihitung dari riwayat sampai saat itu. */
export function rewardForAttempt(user: UserData, questions: Question[], attemptId: string): Reward {
  const attempt = user.attempts.find((a) => a.id === attemptId)
  const at = attempt?.finishedAt ?? ''
  const earlier: UserData = {
    ...user,
    attempts: user.attempts.filter((a) => a.finishedAt < at),
    drillLogs: user.drillLogs.filter((d) => d.at < at),
  }
  const now = attempt ? new Date(at) : new Date()
  return compareGame(
    buildGame(earlier, questions, now),
    buildGame(attempt ? { ...earlier, attempts: [...earlier.attempts, attempt] } : earlier, questions, now),
  )
}

/** 1 bintang sudah dicoba, 2 mencapai target lolos, 3 menguasai 85%. */
export const starsFor = ({ mastery, target }: TopicRow) => (mastery === undefined ? 0 : mastery >= 0.85 ? 3 : mastery >= target ? 2 : 1)
