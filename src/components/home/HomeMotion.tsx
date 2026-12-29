import { animate, domAnimation, LazyMotion, m, MotionConfig, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Gerak melambat di akhir, dipakai semua animasi Beranda. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const

/** Mengikuti pengaturan "kurangi gerakan" di perangkat. */
export function HomeMotion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}

/** Muncul sekali saat digulir ke layar. */
export function Reveal({ children, delay = 0, from = 'bawah', className }: { children: ReactNode; delay?: number; from?: 'bawah' | 'kiri' | 'kanan'; className?: string }) {
  const offset = from === 'bawah' ? { y: 44 } : { x: from === 'kiri' ? -56 : 56 }
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  )
}

/** Angka yang menghitung naik saat pertama kali terlihat. */
export function CountUp({ to, duration = 1.3 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!seen || reduced) return
    const run = animate(0, to, { duration, ease: EASE_OUT, onUpdate: (v) => setValue(Math.round(v)) })
    return () => run.stop()
  }, [seen, reduced, to, duration])
  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>{reduced ? to : value}</span>
      <span className="sr-only">{to}</span>
    </span>
  )
}

/** Wadah yang tingginya mengikuti isi dengan halus. */
export function AutoHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useEffect(() => {
    if (!inner.current) return
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize))
    observer.observe(inner.current)
    return () => observer.disconnect()
  }, [])
  return (
    <m.div initial={false} animate={{ height }} transition={{ duration: 0.3, ease: EASE_OUT }} className="overflow-hidden">
      <div ref={inner}>{children}</div>
    </m.div>
  )
}
