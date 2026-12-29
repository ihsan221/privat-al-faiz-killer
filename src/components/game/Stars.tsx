import { Star } from 'lucide-react'

export function Stars({ count, of = 3, size = 16, label }: { count: number; of?: number; size?: number; label?: string }) {
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="inline-flex">
      {Array.from({ length: of }, (_, i) => (
        <Star key={i} size={size} strokeWidth={2} className={i < count ? 'fill-sun text-sun-deep' : 'fill-slate-200 text-slate-300'} />
      ))}
    </span>
  )
}
