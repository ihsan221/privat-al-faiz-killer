import { inBank } from './bank'
import type { Attempt, OptionKey, Question, SubtestId, UserData } from '../types'
import {
  isCorrect, pointsFor, POINTS_PER_QUESTION, scoreAttempt, SUBTEST_ORDER, SUBTESTS, type ScoreSummary, type SubtestScore,
} from './scoring'

export interface ScoredAttempt {
  attempt: Attempt
  score: ScoreSummary
}

export interface TopicMastery {
  subtest: SubtestId
  topic: string
  /** 0 sampai 1. */
  mastery: number
  /** Bagian minimal agar lolos ambang batas, 0 sampai 1. */
  target: number
  seen: number
}

interface AnswerRecord {
  question: Question
  answer?: OptionKey
  at: string
}

function collectRecords(user: UserData, questions: Question[]): AnswerRecord[] {
  const map = new Map(questions.map((q) => [q.id, q]))
  const fromAttempts = user.attempts.flatMap((a) => a.questionIds.map((id) => ({ id, answer: a.answers[id], at: a.finishedAt })))
  const fromDrills = user.drillLogs.map((d) => ({ id: d.questionId, answer: d.answer, at: d.at }))
  return [...fromAttempts, ...fromDrills].flatMap(({ id, answer, at }) => {
    const question = map.get(id)
    return question ? [{ question, answer, at }] : []
  })
}

export interface QuestionStatus {
  answered: Set<string>
  everWrong: Set<string>
  /** Berapa kali dijawab dan berapa kali tepat. */
  tries: Map<string, { total: number; correct: number }>
}

export function getQuestionStatus(user: UserData, questions: Question[]): QuestionStatus {
  const answered = new Set<string>()
  const everWrong = new Set<string>()
  const tries: QuestionStatus['tries'] = new Map()
  for (const { question, answer } of collectRecords(user, questions.filter(inBank))) {
    if (!answer) continue
    const correct = isCorrect(question, answer)
    const t = tries.get(question.id) ?? { total: 0, correct: 0 }
    tries.set(question.id, { total: t.total + 1, correct: t.correct + (correct ? 1 : 0) })
    answered.add(question.id)
    if (!correct) everWrong.add(question.id)
  }
  return { answered, everWrong, tries }
}

export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

const shiftDay = (from: Date, days: number) => {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return d
}

export function getStreak(user: UserData, now = new Date()) {
  const active = new Set(
    [...user.attempts.map((a) => a.finishedAt), ...user.drillLogs.map((d) => d.at)].map((iso) => dayKey(new Date(iso))),
  )
  const doneToday = active.has(dayKey(now))
  // Hari ini belum latihan tidak memutus streak sampai harinya lewat.
  let count = 0
  let cursor = doneToday ? now : shiftDay(now, -1)
  while (active.has(dayKey(cursor))) {
    count++
    cursor = shiftDay(cursor, -1)
  }
  return { count, doneToday }
}

/** Jumlah soal yang dijawab per hari, dari yang terlama sampai hari ini. */
export function getDailyCounts(user: UserData, questions: Question[], days: number, now = new Date()) {
  const counts = new Map<string, number>()
  for (const { answer, at } of collectRecords(user, questions)) {
    if (!answer) continue
    const key = dayKey(new Date(at))
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Array.from({ length: days }, (_, i) => {
    const date = shiftDay(now, i - days + 1)
    return { date, count: counts.get(dayKey(date)) ?? 0 }
  })
}

export interface TopicRow {
  subtest: SubtestId
  topic: string
  questionCount: number
  target: number
  /** Kosong jika belum pernah dikerjakan. */
  mastery?: number
}

/** Semua topik di bank soal, urut seperti di bank. */
export function getTopicRows(user: UserData, questions: Question[]): TopicRow[] {
  const mastery = new Map(getTopicMastery(user, questions).map((t) => [`${t.subtest}:${t.topic}`, t.mastery]))
  const rows = new Map<string, TopicRow>()
  for (const q of questions.filter(inBank)) {
    const key = `${q.subtest}:${q.topic}`
    const { threshold, max } = SUBTESTS[q.subtest]
    const row = rows.get(key) ?? {
      subtest: q.subtest, topic: q.topic, questionCount: 0, target: threshold / max, mastery: mastery.get(key),
    }
    row.questionCount++
    rows.set(key, row)
  }
  return [...rows.values()]
}

/** Rata-rata detik per soal yang dijawab. */
export function getPace({ answers, timeSpent }: Attempt) {
  const ids = Object.keys(answers)
  return ids.length ? Math.round(ids.reduce((sum, id) => sum + (timeSpent[id] ?? 0), 0) / ids.length) : 0
}

export function getTopicMastery(user: UserData, questions: Question[]): TopicMastery[] {
  const groups = new Map<string, { subtest: SubtestId; topic: string; points: number; seen: number }>()
  for (const { question: q, answer } of collectRecords(user, questions)) {
    const key = `${q.subtest}:${q.topic}`
    const g = groups.get(key) ?? { subtest: q.subtest, topic: q.topic, points: 0, seen: 0 }
    g.points += pointsFor(q, answer)
    g.seen++
    groups.set(key, g)
  }
  return [...groups.values()].map(({ subtest, topic, points, seen }) => ({
    subtest,
    topic,
    seen,
    mastery: points / (seen * POINTS_PER_QUESTION),
    target: SUBTESTS[subtest].threshold / SUBTESTS[subtest].max,
  }))
}

const average = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)

export function buildDashboard(user: UserData, questions: Question[]) {
  const scored: ScoredAttempt[] = [...user.attempts]
    .sort((a, b) => a.finishedAt.localeCompare(b.finishedAt))
    .map((attempt) => ({ attempt, score: scoreAttempt(attempt, questions) }))
  // Hanya simulasi lengkap yang sebanding dengan skala 550.
  const full = scored.filter((s) => s.score.isFull)

  return {
    scored,
    full,
    questionsDone: collectRecords(user, questions).filter((r) => r.answer).length,
    averageTotal: average(full.map((s) => s.score.total)),
    latest: full[full.length - 1] as ScoredAttempt | undefined,
    previous: full[full.length - 2] as ScoredAttempt | undefined,
    best: full.reduce((max, s) => Math.max(max, s.score.total), 0),
    subtestAverages: Object.fromEntries(
      SUBTEST_ORDER.map((id) => [
        id,
        average(scored.flatMap((s) => s.score.subtests.filter((x: SubtestScore) => x.subtest === id).map((x) => x.score))),
      ]),
    ) as Record<SubtestId, number>,
    // Diurutkan dari yang paling jauh di bawah kebutuhan lolos.
    weakest: getTopicMastery(user, questions)
      .sort((a, b) => a.mastery - a.target - (b.mastery - b.target))
      .slice(0, 3),
    topics: getTopicRows(user, questions),
    status: getQuestionStatus(user, questions),
    daily: getDailyCounts(user, questions, 14),
    streak: getStreak(user),
  }
}

export type DashboardData = ReturnType<typeof buildDashboard>
