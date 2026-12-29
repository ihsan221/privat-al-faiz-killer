import type { ReactNode } from 'react'

/** Keadaan kosong atau gagal, selalu dengan langkah lanjutan. */
export function Message({ title, children, action, as: Heading = 'h2' }: { title: string; children?: ReactNode; action?: ReactNode; as?: 'h1' | 'h2' }) {
  return (
    <div className="panel px-6 py-10">
      <Heading className="text-2xl font-bold">{title}</Heading>
      {children && <p className="mt-2 max-w-prose text-slate-600">{children}</p>}
      {action && <div className="mt-5 flex gap-3">{action}</div>}
    </div>
  )
}
