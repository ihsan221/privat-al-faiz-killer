import { m, useReducedMotion } from 'framer-motion'

const looks = ['border-blue-950 bg-sun text-blue-950', 'border-white bg-pencil text-white', 'border-blue-500 bg-white text-blue-700', 'border-white bg-tkp text-blue-950']

/** Bulatan jawaban yang berhamburan sekali. Dipakai di dalam LazyMotion. */
export function Confetti({ pieces = 22, spread = 260 }: { pieces?: number; spread?: number }) {
  if (useReducedMotion()) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {Array.from({ length: pieces }, (_, i) => {
        const side = i % 2 ? 1 : -1
        return (
          <m.span
            key={i}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [1, 1, 0], x: side * (60 + ((i * 47) % spread)), y: [0, -120 - ((i * 61) % 170), 190], rotate: side * 260, scale: 1 }}
            transition={{ duration: 2.4, delay: (i % 6) * 0.05, ease: 'easeOut' }}
            className={`absolute left-1/2 top-1/2 grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-bold ${looks[i % looks.length]}`}
          >
            {'ABCDE'[i % 5]}
          </m.span>
        )
      })}
    </div>
  )
}
