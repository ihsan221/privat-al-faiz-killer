import { Bookmark, CircleX, Play, type LucideIcon } from 'lucide-react'
import type { HistoryFilter, QuestionFilter } from '../../lib/filters'
import { SUBTEST_ORDER } from '../../lib/scoring'
import type { SubtestId } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Segmented } from '../ui/Segmented'
import { SearchField } from './SearchField'
import { subtestOptions } from './subtestOptions'

const histories: { value: HistoryFilter; label: string }[] = [
  { value: 'semua', label: 'Semua status' },
  { value: 'belum', label: 'Belum dikerjakan' },
  { value: 'salah', label: 'Pernah salah' },
  { value: 'tepat', label: 'Selalu tepat' },
]

function QuickToggle({
  active, count, label, Icon, activeClass, onClick,
}: { active: boolean; count: number; label: string; Icon: LucideIcon; activeClass: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 text-sm font-medium transition-colors ${
        active ? activeClass : 'border-blue-400 bg-white text-blue-900 hover:bg-blue-50'
      }`}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden fill={active && Icon === Bookmark ? 'currentColor' : 'none'} />
      {label} <span className="tabular-nums">{count}</span>
    </button>
  )
}

interface Props {
  filter: QuestionFilter
  topics: { subtest: SubtestId; topic: string }[]
  count: number
  markedCount: number
  wrongCount: number
  drillHref: string
  onChange: (patch: Partial<QuestionFilter>) => void
}

export function QuestionFilterBar({ filter, topics, count, markedCount, wrongCount, drillHref, onChange }: Props) {
  const groups = SUBTEST_ORDER.filter((s) => filter.subtest === 'semua' || s === filter.subtest)

  return (
    <div className="sticky top-16 z-10 -mx-4 border-b border-hairline bg-canvas px-4 pb-2 pt-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      <div className="flex items-center gap-3">
        <SearchField
          value={filter.query}
          onChange={(query) => onChange({ query })}
          placeholder="Cari isi atau topik soal"
          className="min-w-0 flex-1"
        />
        <p role="status" className="hidden whitespace-nowrap font-semibold tabular-nums sm:block">{count} soal</p>
        {count > 0 && (
          <ButtonLink to={drillHref} className="shrink-0 tabular-nums" aria-label={`Drill ${count} soal ini`}>
            <Play size={15} aria-hidden className="hidden sm:block" />
            <span>Drill {count}<span className="hidden sm:inline"> soal ini</span></span>
          </ButtonLink>
        )}
      </div>
      <div className="scroll-row -mx-4 mt-1 flex items-center gap-2 px-4 py-1 sm:-mx-6 sm:px-6 lg:-mx-1 lg:px-1">
        <Segmented
          label="Subtes"
          scroll={false}
          value={filter.subtest}
          options={subtestOptions}
          onChange={(subtest) => {
            // Topik milik subtes lain tidak akan cocok, jadi dilepas.
            const keep = subtest === 'semua' || topics.some((t) => t.topic === filter.topic && t.subtest === subtest)
            onChange({ subtest, topic: keep ? filter.topic : '' })
          }}
        />
        <select
          aria-label="Topik"
          value={filter.topic}
          onChange={(e) => onChange({ topic: e.target.value })}
          className={`field w-40 shrink-0 px-2.5 lg:hidden ${filter.topic ? 'order-first !border-blue-700 sm:order-none !bg-blue-50 text-blue-800' : ''}`}
        >
          <option value="">Semua topik</option>
          {groups.map((s) => (
            <optgroup key={s} label={s}>
              {topics.filter((t) => t.subtest === s).map((t) => <option key={t.topic}>{t.topic}</option>)}
            </optgroup>
          ))}
        </select>
        <select
          aria-label="Status"
          value={filter.history}
          onChange={(e) => onChange({ history: e.target.value as HistoryFilter })}
          className={`field w-40 shrink-0 px-2.5 ${filter.history !== 'semua' ? '!border-blue-700 !bg-blue-50 text-blue-800' : ''}`}
        >
          {histories.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <div className="flex gap-2 lg:ml-auto">
          <QuickToggle
            label="Pernah salah"
            Icon={CircleX}
            count={wrongCount}
            active={filter.history === 'salah'}
            activeClass="border-rose-300 bg-rose-50 text-rose-800"
            onClick={() => onChange({ history: filter.history === 'salah' ? 'semua' : 'salah' })}
          />
          <QuickToggle
            label="Ditandai"
            Icon={Bookmark}
            count={markedCount}
            active={filter.markedOnly}
            activeClass="border-sun-deep bg-sun-soft text-blue-950"
            onClick={() => onChange({ markedOnly: !filter.markedOnly })}
          />
        </div>
      </div>
    </div>
  )
}
