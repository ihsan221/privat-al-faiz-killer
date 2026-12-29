import { stampSession } from '../../lib/session'
import type { Answers, Attempt, CatSession, Figure, Glyph, OptionKey, Question, SubtestId, Tryout, TryoutPackage } from '../../types'

/** Bentuk baris di database dan pemetaannya ke tipe aplikasi. Kolom mengikuti supabase/migrations. */

export interface QuestionRow {
  id: string
  subtest: SubtestId
  topic: string
  stem: string
  options: Record<OptionKey, string>
  answer: OptionKey | null
  weights: Record<OptionKey, number> | null
  explanation: string
  figure: Figure | null
  option_figures: Record<OptionKey, Glyph[]> | null
}

export interface TryoutRow {
  id: string
  title: string
  duration_min: number
  tryout_questions: { question_id: string; position: number }[]
}

export interface PackageRow {
  id: string
  title: string
  description: string
  subtests: SubtestId[]
  updated_on: string
  package_tryouts: { tryout_id: string; position: number }[]
}

export interface SessionRow {
  tryout_id: string
  question_ids: string[]
  answers: Answers
  doubtful: string[]
  time_spent: Record<string, number>
  current_index: number
  remaining_sec: number
  started_at: string
  updated_at: string
}

export interface AttemptRow {
  id: string
  tryout_id: string
  title: string
  question_ids: string[]
  answers: Answers
  doubtful: string[]
  time_spent: Record<string, number>
  used_sec: number
  finished_at: string
}

export interface DrillRow {
  question_id: string
  answer: OptionKey
  answered_at: string
}

const iso = (value: string) => new Date(value).toISOString()
const inOrder = <T extends { position: number }>(rows: T[]) => [...rows].sort((a, b) => a.position - b.position)

export function toQuestion(r: QuestionRow): Question {
  const base = {
    id: r.id, topic: r.topic, stem: r.stem, options: r.options, explanation: r.explanation,
    ...(r.figure && { figure: r.figure }),
    ...(r.option_figures && { optionFigures: r.option_figures }),
  }
  // Constraint `questions_scoring` menjamin kolom yang sesuai selalu terisi.
  return r.subtest === 'TKP'
    ? { ...base, subtest: 'TKP', weights: r.weights! }
    : { ...base, subtest: r.subtest, answer: r.answer! }
}

export const toTryout = (r: TryoutRow): Tryout => ({
  id: r.id,
  title: r.title,
  durationMin: r.duration_min,
  questionIds: inOrder(r.tryout_questions).map((x) => x.question_id),
})

export const toPackage = (r: PackageRow): TryoutPackage => ({
  id: r.id,
  title: r.title,
  description: r.description,
  subtests: r.subtests,
  updatedAt: r.updated_on,
  tryoutIds: inOrder(r.package_tryouts).map((x) => x.tryout_id),
})

export const toSession = (r: SessionRow): CatSession => stampSession({
  tryoutId: r.tryout_id,
  questionIds: r.question_ids,
  answers: r.answers,
  doubtful: r.doubtful,
  timeSpent: r.time_spent,
  currentIndex: r.current_index,
  remainingSec: r.remaining_sec,
  startedAt: iso(r.started_at),
}, new Date(r.updated_at))

export const fromSession = (s: CatSession): SessionRow => ({
  tryout_id: s.tryoutId,
  question_ids: s.questionIds,
  answers: s.answers,
  doubtful: s.doubtful,
  time_spent: s.timeSpent,
  current_index: s.currentIndex,
  remaining_sec: s.remainingSec,
  started_at: s.startedAt,
  updated_at: s.lastSavedAt,
})

export const toAttempt = (r: AttemptRow): Attempt => ({
  id: r.id,
  tryoutId: r.tryout_id,
  title: r.title,
  questionIds: r.question_ids,
  answers: r.answers,
  doubtful: r.doubtful,
  timeSpent: r.time_spent,
  usedSec: r.used_sec,
  finishedAt: iso(r.finished_at),
})
