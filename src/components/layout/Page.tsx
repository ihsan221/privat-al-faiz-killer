import type { ReactNode } from 'react'

/** Kepala halaman ringkas supaya isinya langsung terlihat. */
export function Page({ title, intro, aside, children }: { title: string; intro?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="wrap pb-14">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-6 pt-7">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-5 gap-y-1">
          <h1 className="text-4xl font-bold">{title}</h1>
          {intro && <p className="max-w-prose text-slate-600">{intro}</p>}
        </div>
        {aside}
      </div>
      {children}
    </div>
  )
}
