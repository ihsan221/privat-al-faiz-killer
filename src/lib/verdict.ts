import type { OptionKey, Question } from '../types'
import { bestOption, isCorrect, pointsFor } from './scoring'

/** Kalimat hasil satu jawaban, dipakai di Drill dan contoh soal Beranda. */
export function verdictFor(question: Question, answer: OptionKey) {
  const correct = isCorrect(question, answer)
  if (question.subtest === 'TKP') return { correct, text: `Pilihanmu bernilai ${pointsFor(question, answer)} dari 5 poin` }
  return { correct, text: correct ? 'Benar, 5 poin' : `Belum tepat, kuncinya ${bestOption(question)}` }
}
