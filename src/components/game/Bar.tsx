/** Batang kemajuan tebal dengan kilau di atasnya. */
export function Bar({ value, goal, label, fill = 'bg-sun-deep', className = 'h-4' }: { value: number; goal: number; label: string; fill?: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={value} className={`overflow-hidden rounded-full bg-blue-100 ${className}`}>
      <div className={`h-full rounded-full transition-[width] duration-700 ${fill}`} style={{ width: `${goal ? Math.min(100, (value / goal) * 100) : 100}%` }}>
        <div className="mx-2 h-1/2 rounded-full pt-[3px]"><div className="h-[3px] rounded-full bg-white/50" /></div>
      </div>
    </div>
  )
}
