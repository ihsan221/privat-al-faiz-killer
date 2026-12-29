import { Bookmark, ClipboardCheck, Flame, Library, Map, Timer, Zap } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useBookmarkCount } from '../../hooks/useBookmarks'
import { useGame } from '../../hooks/useGame'
import { bankHref } from '../../lib/filters'
import { DataSettings } from './DataSettings'

const links = [
  { to: '/progres', label: 'Dashboard', Icon: Map },
  { to: '/packages', label: 'Try out', Icon: Timer },
  { to: '/soal', label: 'Bank soal', Icon: Library },
  { to: '/results', label: 'Hasil', Icon: ClipboardCheck },
]

export function AppShell() {
  const { pathname } = useLocation()
  const marked = useBookmarkCount()
  const game = useGame()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const isActive = (to: string) => pathname.startsWith(to)

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      <a href="#isi" className="sr-only z-50 bg-pencil px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3">
        Lewati ke isi
      </a>
      <header className="sticky top-0 z-20 border-b-2 border-hairline bg-canvas">
        <div className="wrap flex h-16 items-center gap-2">
          <Link to="/progres" className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-xl font-bold">
            <img src="/favicon.svg" alt="" className="h-8 w-8" />
            <span className="max-[380px]:sr-only">Ruang SKD</span>
          </Link>
          <nav aria-label="Navigasi utama" className="mr-2 hidden gap-1 lg:flex">
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                aria-current={isActive(to) ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-full px-4 font-bold transition-colors ${
                  isActive(to) ? 'bg-blue-100 text-blue-900' : 'text-blue-800 hover:bg-blue-50'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
          {game && (
            <Link to="/progres" className="flex h-11 items-center gap-2 rounded-full px-1.5 font-bold tabular-nums hover:bg-blue-50">
              <span className="flex items-center gap-1" title="Hari berturut-turut">
                <Flame size={22} aria-hidden className={game.streak.count ? 'fill-tkp text-tkp-ink' : 'fill-slate-200 text-slate-400'} />
                <span className="sr-only">Streak </span>{game.streak.count}<span className="sr-only"> hari,</span>
              </span>
              <span className="flex items-center gap-1" title="XP">
                <Zap size={21} aria-hidden className="fill-sun text-sun-deep" />
                {game.xp}<span className="sr-only"> XP</span>
              </span>
            </Link>
          )}
          <Link
            to={bankHref({ markedOnly: true })}
            aria-label={`Soal ditandai, ${marked}`}
            title="Soal ditandai"
            className="hidden h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2.5 sm:flex font-semibold tabular-nums text-blue-800 transition-colors hover:bg-blue-50"
          >
            <Bookmark size={20} strokeWidth={1.75} aria-hidden fill={marked ? '#ffcb2e' : 'none'} />
            {marked > 0 && marked}
          </Link>
          <DataSettings />
        </div>
      </header>
      <main id="isi" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <footer className="border-t-2 border-hairline">
        <p className="wrap py-6 text-sm text-slate-600">
          Ambang batas mengikuti Kepmenpanrb 674/2026, kebutuhan umum. Soal di sini adalah soal latihan, bukan soal resmi BKN.
        </p>
      </footer>
      <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-4 border-t-2 border-hairline bg-canvas px-1 lg:hidden">
        {links.map(({ to, label, Icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={isActive(to) ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-bold ${isActive(to) ? 'bg-blue-100 text-blue-900' : 'text-blue-800'}`}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
