import type { Answers, Attempt, OptionKey, Question, SubtestId } from '../types'

export const SUBTEST_ORDER: SubtestId[] = ['TWK', 'TIU', 'TKP']
export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E']
export const POINTS_PER_QUESTION = 5

/** Kepmenpanrb Nomor 674 Tahun 2026, kebutuhan umum. */
export const SUBTESTS: Record<SubtestId, { name: string; max: number; threshold: number }> = {
  TWK: { name: 'Tes Wawasan Kebangsaan', max: 150, threshold: 65 },
  TIU: { name: 'Tes Intelegensia Umum', max: 175, threshold: 80 },
  TKP: { name: 'Tes Karakteristik Pribadi', max: 225, threshold: 166 },
}
export const OFFICIAL_QUESTION_COUNT = 110
export const TOTAL_MAX = 550
export const TOTAL_THRESHOLD = 311

/** 100 menit untuk 110 soal, dibulatkan. */
export const TARGET_SECONDS = 55

export function pointsFor(q: Question, answer?: OptionKey) {
  if (!answer) return 0
  if (q.subtest === 'TKP') return q.weights[answer]
  return q.answer === answer ? POINTS_PER_QUESTION : 0
}

export function bestOption(q: Question): OptionKey {
  return q.subtest === 'TKP' ? OPTION_KEYS.find((k) => q.weights[k] === 5)! : q.answer
}

/** TKP tidak punya jawaban salah, jadi bobot 4 ke atas dihitung tepat. */
export const isCorrect = (q: Question, answer?: OptionKey) => pointsFor(q, answer) >= 4

export interface SubtestScore {
  subtest: SubtestId
  total: number
  correct: number
  points: number
  /** Poin disetarakan ke nilai maksimal resmi subtes. */
  score: number
  threshold: number
  max: number
  passed: boolean
}

export interface ScoreSummary {
  subtests: SubtestScore[]
  total: number
  max: number
  passed: boolean
  /** Memuat TWK, TIU, dan TKP sekaligus. */
  isFull: boolean
}

export function scoreAnswers(items: Question[], answers: Answers): ScoreSummary {
  const subtests = SUBTEST_ORDER.flatMap<SubtestScore>((id) => {
    const group = items.filter((q) => q.subtest === id)
    if (!group.length) return []
    const { max, threshold } = SUBTESTS[id]
    const points = group.reduce((sum, q) => sum + pointsFor(q, answers[q.id]), 0)
    // Dibulatkan ke bawah supaya skor tidak lolos hanya karena pembulatan.
    const score = Math.floor((points * max) / (group.length * POINTS_PER_QUESTION))
    return [{
      subtest: id,
      total: group.length,
      correct: group.filter((q) => isCorrect(q, answers[q.id])).length,
      points, score, threshold, max,
      passed: score >= threshold,
    }]
  })
  return {
    subtests,
    total: subtests.reduce((s, x) => s + x.score, 0),
    max: subtests.reduce((s, x) => s + x.max, 0),
    passed: subtests.length > 0 && subtests.every((x) => x.passed),
    isFull: subtests.length === SUBTEST_ORDER.length,
  }
}

export type Diagnosis = 'cepat-benar' | 'lambat-benar' | 'cepat-salah' | 'lambat-salah' | 'kosong'

export function diagnose(q: Question, answer: OptionKey | undefined, seconds: number): Diagnosis {
  if (!answer) return 'kosong'
  const pace = seconds <= TARGET_SECONDS ? 'cepat' : 'lambat'
  return `${pace}-${isCorrect(q, answer) ? 'benar' : 'salah'}`
}

export const pickQuestions = (all: Question[], ids: string[]) => {
  const map = new Map(all.map((q) => [q.id, q]))
  return ids.flatMap((id) => map.get(id) ?? [])
}

export const scoreAttempt = (attempt: Attempt, all: Question[]) =>
  scoreAnswers(pickQuestions(all, attempt.questionIds), attempt.answers)
