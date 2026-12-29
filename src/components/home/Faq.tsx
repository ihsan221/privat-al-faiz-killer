import { AnimatePresence, m } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import { EASE_OUT, Reveal } from './HomeMotion'

const items = [
  ['Apakah soalnya resmi dari BKN?', 'Bukan. Semua soal adalah latihan buatan sendiri yang mengikuti topik dan komposisi SKD.'],
  ['Bagaimana skornya dihitung?', 'TWK dan TIU bernilai 5 poin per jawaban benar, TKP 1 sampai 5 poin sesuai pilihanmu. Ambang batasnya mengikuti Kepmenpanrb 674/2026. Try out per subtes dinilai terhadap ambang batas subtes itu saja.'],
  ['Kalau berhenti di tengah, apakah harus mengulang?', 'Tidak. Jawaban dan sisa waktumu tersimpan, dan timernya berhenti. Buka try out yang sama untuk melanjutkan.'],
  supabase
    ? ['Progresku tersimpan di mana?', 'Di akunmu, jadi bisa dibuka dari perangkat lain setelah masuk.']
    : ['Progresku tersimpan di mana?', 'Di browser yang kamu pakai. Progres tidak ikut ke perangkat lain dan hilang kalau data browser dihapus.'],
]

function Item({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <li className="border-t-2 border-blue-950">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-6 py-5 text-left text-xl font-bold hover:text-blue-700 sm:text-2xl">
          {question}
          <m.span aria-hidden animate={{ rotate: open ? 45 : 0 }} className="shrink-0"><Plus size={28} /></m.span>
        </button>
      </h3>
      <div id={id}>
        <AnimatePresence initial={false}>
          {open && (
            <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="overflow-hidden">
              <p className="max-w-prose pb-6 text-lg leading-relaxed text-slate-700">{answer}</p>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  )
}

export function Faq() {
  return (
    <section id="tanya" className="pb-16 lg:pb-24">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
        <Reveal from="kiri"><h2 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Yang sering ditanyakan</h2></Reveal>
        <ul className="border-b-2 border-blue-950">{items.map(([q, a]) => <Item key={q} question={q} answer={a} />)}</ul>
      </div>
    </section>
  )
}
