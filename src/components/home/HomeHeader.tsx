import { m, useScroll } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../auth/account'
import { ButtonLink } from '../ui/Button'

const sections = [
  { id: 'cara-kerja', label: 'Cara kerja' },
  { id: 'level', label: 'Naik level' },
  { id: 'materi', label: 'Materi' },
  { id: 'coba', label: 'Coba soal' },
  { id: 'pilihan', label: 'Try out' },
  { id: 'tanya', label: 'Tanya jawab' },
]

export function HomeHeader() {
  const { status } = useAccount()
  const { scrollYProgress } = useScroll()
  const [active, setActive] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) setActive(e.target.id)
        else setActive((now) => (now === e.target.id ? '' : now))
      }
    }, { rootMargin: '-45% 0px -50% 0px' })
    for (const { id } of sections) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-canvas shadow-[0_1px_0_rgb(var(--hairline))]">
      <div className="wrap flex h-[4.5rem] items-center gap-2">
        <Link to="/" onClick={() => window.scrollTo({ top: 0 })} className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-xl font-bold">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          Ruang SKD
        </Link>
        <nav aria-label="Bagian halaman" className="mr-4 hidden lg:flex">
          {sections.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} className="relative flex min-h-11 items-center px-4 font-medium hover:text-blue-700">
              {label}
              {active === id && <m.span layout={false} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} className="absolute inset-x-4 bottom-1 h-[3px] bg-sun-deep" />}
            </a>
          ))}
        </nav>
        <ButtonLink to={status === 'masuk' ? '/progres' : '/masuk'} className="!rounded-full !px-6 !text-base">
          {status === 'masuk' ? 'Buka dashboard' : 'Masuk'}
        </ButtonLink>
      </div>
      <m.div aria-hidden style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-blue-500" />
    </header>
  )
}
