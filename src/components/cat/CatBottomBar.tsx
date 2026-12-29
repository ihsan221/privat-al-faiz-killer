import { Check, ChevronLeft, ChevronRight, LayoutGrid, Power } from 'lucide-react'
import { Button } from '../ui/Button'

interface Props {
  title: string
  answered: number
  total: number
  currentIndex: number
  isDoubtful: boolean
  onGo: (index: number) => void
  onToggleDoubtful: () => void
  onOpenMap: () => void
  onFinish: () => void
}

/** Tombol soal dan bilah tugas di bawah, meniru Safe Exam Browser. */
export function CatBottomBar({ title, answered, total, currentIndex, isDoubtful, onGo, onToggleDoubtful, onOpenMap, onFinish }: Props) {
  return (
    <footer className="sticky bottom-0 z-20 border-t-[1.5px] border-blue-500 bg-canvas">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2.5 sm:px-6">
        <Button variant="secondary" disabled={currentIndex === 0} onClick={() => onGo(currentIndex - 1)} className="justify-self-start">
          <ChevronLeft size={18} aria-hidden />
          <span className="sr-only sm:not-sr-only">Soal sebelumnya</span>
        </Button>
        <label className="flex min-h-11 cursor-pointer select-none items-center gap-3 border border-sun-deep bg-sun px-5 font-bold text-blue-950 hover:bg-[#ffd75c] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600">
          <input type="checkbox" checked={isDoubtful} onChange={onToggleDoubtful} className="sr-only" />
          <span aria-hidden className="grid h-5 w-5 place-items-center border-2 border-blue-950 bg-white">{isDoubtful && <Check size={16} strokeWidth={4} />}</span>
          Ragu-ragu
        </label>
        <Button disabled={currentIndex === total - 1} onClick={() => onGo(currentIndex + 1)} className="justify-self-end">
          <span className="sr-only sm:not-sr-only">Soal berikutnya</span>
          <ChevronRight size={18} aria-hidden />
        </Button>
      </div>
      <div className="flex h-12 items-stretch bg-pencil text-white">
        <p className="hidden items-center border-r border-white/20 px-6 font-semibold lg:flex">{title}</p>
        <p className="hidden items-center px-6 tabular-nums lg:flex">{answered} dari {total} terjawab</p>
        <button type="button" onClick={onOpenMap} className="flex items-center gap-2 px-4 font-semibold tabular-nums hover:bg-white/10 focus-visible:-outline-offset-2 focus-visible:outline-white lg:hidden">
          <LayoutGrid size={18} aria-hidden />
          {answered}/{total} terjawab
        </button>
        <p className="ml-auto flex items-center px-4 tabular-nums" title="Jam sekarang"><span className="sr-only">Jam sekarang </span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
        <button type="button" onClick={onFinish} className="flex items-center gap-2 bg-rose-700 px-5 font-bold hover:bg-rose-800 focus-visible:-outline-offset-2 focus-visible:outline-white sm:px-7">
          <Power size={18} aria-hidden />
          Selesai
        </button>
      </div>
    </footer>
  )
}
