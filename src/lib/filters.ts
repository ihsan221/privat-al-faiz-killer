import type { Question, SubtestId } from '../types'
import type { QuestionStatus } from './analytics'

export type SubtestFilter = 'semua' | SubtestId
export type HistoryFilter = 'semua' | 'belum' | 'salah' | 'tepat'

/** Filter bank soal. URL adalah satu-satunya tempat menyimpannya. */
export interface QuestionFilter {
  subtest: SubtestFilter
  /** Nama topik, atau kosong untuk semua topik. */
  topic: string
  history: HistoryFilter
  markedOnly: boolean
  query: string
}

export const emptyQuestionFilter: QuestionFilter = {
  subtest: 'semua', topic: '', history: 'semua', markedOnly: false, query: '',
}

/** Nilai yang tidak dikenal dianggap tidak menyaring. */
const oneOf = <T extends string>(value: string | null, allowed: readonly T[]) =>
  allowed.find((x) => x === value) ?? ('semua' as const)

const parseSubtest = (params: URLSearchParams): SubtestFilter => oneOf(params.get('subtes'), ['TWK', 'TIU', 'TKP'])

export function parseQuestionFilter(params: URLSearchParams): QuestionFilter {
  return {
    subtest: parseSubtest(params),
    topic: params.get('topik') ?? '',
    history: oneOf(params.get('status'), ['belum', 'salah', 'tepat']),
    // `status=ditandai` dipakai tautan versi lama.
    markedOnly: params.has('ditandai') || params.get('status') === 'ditandai',
    query: params.get('q') ?? '',
  }
}

export function questionFilterParams(f: QuestionFilter) {
  const params = new URLSearchParams()
  if (f.subtest !== 'semua') params.set('subtes', f.subtest)
  if (f.topic) params.set('topik', f.topic)
  if (f.history !== 'semua') params.set('status', f.history)
  if (f.markedOnly) params.set('ditandai', '1')
  if (f.query) params.set('q', f.query)
  return params
}

export const matchesText = (query: string, ...fields: string[]) => {
  const haystack = fields.join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word))
}

export type HistoryState = Exclude<HistoryFilter, 'semua'>

export const historyOf = (id: string, status: QuestionStatus): HistoryState =>
  status.everWrong.has(id) ? 'salah' : status.answered.has(id) ? 'tepat' : 'belum'

export function filterQuestions(
  questions: Question[], filter: QuestionFilter, status: QuestionStatus, bookmarks: string[],
) {
  return questions.filter((q) => {
    if (filter.subtest !== 'semua' && q.subtest !== filter.subtest) return false
    if (filter.topic && q.topic !== filter.topic) return false
    if (filter.history !== 'semua' && historyOf(q.id, status) !== filter.history) return false
    if (filter.markedOnly && !bookmarks.includes(q.id)) return false
    return matchesText(filter.query, q.subtest, q.topic, q.stem)
  })
}

/** Tautan ke bank soal yang sudah tersaring. */
export const bankHref = (filter: Partial<QuestionFilter>) =>
  `/soal?${questionFilterParams({ ...emptyQuestionFilter, ...filter })}`
