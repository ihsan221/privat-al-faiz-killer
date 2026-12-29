import { Search } from 'lucide-react'

export function SearchField({
  value, onChange, placeholder, className = '',
}: { value: string; onChange: (value: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{placeholder}</span>
      <Search size={18} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field w-full pl-10 pr-3 !font-normal placeholder:text-slate-500"
      />
    </label>
  )
}
