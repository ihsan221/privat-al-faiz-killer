import { Bookmark } from 'lucide-react'

export function BookmarkButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 border px-3 text-sm font-medium transition-colors active:scale-95 ${
        active
          ? 'border-sun-deep bg-sun-soft text-blue-950 hover:bg-sun'
          : 'border-hairline bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
      }`}
    >
      <Bookmark size={16} strokeWidth={1.75} aria-hidden fill={active ? 'currentColor' : 'none'} />
      {active ? 'Ditandai' : 'Tandai'}
    </button>
  )
}
