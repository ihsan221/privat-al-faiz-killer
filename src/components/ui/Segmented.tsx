import type { ReactNode } from 'react'

interface Props<T extends string> {
  label: string
  value: T
  options: { value: T; label: string; count?: number; icon?: ReactNode }[]
  onChange: (value: T) => void
  /** Matikan jika induknya sudah bisa digeser menyamping. */
  scroll?: boolean
}

/** Pilihan tunggal ringkas. Bisa digeser menyamping di layar sempit. */
export function Segmented<T extends string>({ label, value, options, onChange, scroll = true }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={scroll ? 'scroll-row -mx-4 px-4 py-1 sm:mx-0 sm:px-0.5' : 'shrink-0'}>
      <div className="flex w-max gap-1.5">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${
                active
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-hairline bg-white text-blue-900 hover:border-blue-400'
              }`}
            >
              {o.icon}
              {o.label}
              {o.count !== undefined && <span className="tabular-nums opacity-75">{o.count}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
