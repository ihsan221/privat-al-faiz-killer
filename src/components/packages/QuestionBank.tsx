import { useEffect, useMemo, useRef, useState } from 'react'
import { useBookmarks } from '../../hooks/useBookmarks'
import { getQuestionStatus, getTopicRows } from '../../lib/analytics'
import { emptyQuestionFilter, filterQuestions, historyOf, questionFilterParams, type QuestionFilter } from '../../lib/filters'
import type { Question, UserData } from '../../types'
import { Button } from '../ui/Button'
import { Message } from '../ui/Message'
import { QuestionCard } from './QuestionCard'
import { BankProgress, TopicNav } from './TopicSidebar'
import { QuestionFilterBar } from './QuestionFilterBar'

/** Kartu yang ditampilkan sekali muat, supaya halaman tidak terlalu panjang. */
const PAGE_SIZE = 20

interface Props {
  all: Question[]
  user: UserData
  bookmarks: ReturnType<typeof useBookmarks>
  filter: QuestionFilter
  onFilter: (next: QuestionFilter) => void
}

export function QuestionBank({ all, user, bookmarks: { bookmarks, toggle }, filter, onFilter }: Props) {
  const status = useMemo(() => getQuestionStatus(user, all), [user, all])
  const numbers = useMemo(() => new Map(all.map((q, i) => [q.id, i + 1])), [all])
  const topics = useMemo(() => getTopicRows(user, all), [user, all])
  const markedCount = all.filter((q) => bookmarks.includes(q.id)).length
  const questions = filterQuestions(all, filter, status, bookmarks)
  const query = questionFilterParams(filter).toString()

  const [shown, setShown] = useState(PAGE_SIZE)
  const rest = questions.length - shown

  // Setelah filter berubah, hasil dimulai dari atas, bukan dari posisi gulir lama.
  const top = useRef<HTMLDivElement>(null)
  const lastQuery = useRef(query)
  useEffect(() => {
    if (lastQuery.current === query) return
    lastQuery.current = query
    setShown(PAGE_SIZE)
    if (top.current && top.current.getBoundingClientRect().top < 64) top.current.scrollIntoView()
  }, [query])

  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-7">
      <aside className="space-y-4 lg:sticky lg:top-[4.75rem] lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pb-2 lg:[scrollbar-width:thin] lg:[scrollbar-color:#cbd5e1_transparent]">
        <BankProgress status={status} total={all.length} />
        <div className="hidden lg:block">
          <TopicNav topics={topics} active={filter.topic} onSelect={(topic) => onFilter({ ...filter, topic, subtest: 'semua' })} />
        </div>
      </aside>
      <div ref={top} className="min-w-0 scroll-mt-16">
        <QuestionFilterBar
          filter={filter}
          topics={topics}
          count={questions.length}
          markedCount={markedCount}
          wrongCount={status.everWrong.size}
          drillHref={`/drill?${query}`}
          onChange={(patch) => onFilter({ ...filter, ...patch })}
        />
        <div className="mt-4">
          {questions.length ? (
            <>
            <ul className="panel divide-y divide-hairline">
              {questions.slice(0, shown).map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  number={numbers.get(q.id)!}
                  tries={status.tries.get(q.id)}
                  state={historyOf(q.id, status)}
                  marked={bookmarks.includes(q.id)}
                  onToggleMark={() => void toggle(q.id)}
                />
              ))}
            </ul>
            {rest > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Button variant="secondary" onClick={() => setShown(shown + PAGE_SIZE)}>Tampilkan {Math.min(PAGE_SIZE, rest)} soal lagi</Button>
                <p className="text-slate-600">{shown} dari {questions.length} soal tampil</p>
              </div>
            )}
            </>
          ) : (
            <Message
              title="Tidak ada soal yang cocok"
              action={<Button variant="secondary" onClick={() => onFilter(emptyQuestionFilter)}>Hapus filter</Button>}
            >
              {filter.markedOnly && !markedCount
                ? 'Kamu belum menandai soal. Tekan Tandai pada soal yang ingin diulang.'
                : 'Coba kata kunci lain atau longgarkan filternya.'}
            </Message>
          )}
        </div>
      </div>
    </div>
  )
}
