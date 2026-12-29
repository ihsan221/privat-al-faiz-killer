export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Memuat" className="mx-auto w-full max-w-[76rem] space-y-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-72 w-full" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  )
}
