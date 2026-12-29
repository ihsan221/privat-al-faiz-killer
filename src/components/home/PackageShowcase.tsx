import { m } from 'framer-motion'
import { Link } from 'react-router-dom'
import { SUBTESTS } from '../../lib/scoring'
import { subtestStyle } from '../../lib/subtestStyle'
import type { Catalog } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Reveal } from './HomeMotion'

export function PackageShowcase({ catalog }: { catalog: Catalog }) {
  return (
    <section id="pilihan" className="py-16 lg:py-24">
      <div className="wrap">
        <Reveal className="max-w-3xl">
          <h2 className="text-4xl font-bold leading-[1.05] sm:text-6xl">SKD lengkap atau satu subtes saja</h2>
          <p className="mt-4 text-xl text-slate-700">Kerjakan semuanya sekaligus, atau fokus ke subtes yang masih kurang.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
          <Reveal className="flex">
            <m.div whileHover={{ y: -8 }} className="relative flex w-full flex-col overflow-hidden rounded-[22px] bg-sun p-7 sm:p-10">
              <h3 className="text-4xl font-bold sm:text-5xl">Full Try Out SKD</h3>
              <p className="mt-3 max-w-md text-xl">110 soal dalam 100 menit. Komposisi dan waktunya sama dengan SKD asli.</p>
              <div aria-hidden className="mb-8 mt-7 grid grid-cols-[repeat(22,minmax(0,1fr))] gap-1">
                {Array.from({ length: 110 }, (_, i) => (
                  <m.span
                    key={i}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.008, type: 'spring', stiffness: 400, damping: 20 }}
                    className={`aspect-square rounded-full ${i < 30 ? 'bg-twk' : i < 65 ? 'bg-tiu' : 'bg-pencil'}`}
                  />
                ))}
              </div>
              <p className="mb-7 font-semibold">30 TWK, 35 TIU, 45 TKP</p>
              <ButtonLink to="/tryout/simulasi-penuh" className="mt-auto self-start !rounded-full !px-8 !py-4 !text-lg">Mulai full try out</ButtonLink>
            </m.div>
          </Reveal>
          <ul className="grid gap-5">
            {catalog.packages.filter((p) => p.subtests.length === 1).map((pkg, i) => {
              const [subtest] = pkg.subtests
              const tryout = catalog.tryouts.find((t) => t.id === pkg.tryoutIds[0])
              return (
                <li key={pkg.id} className="flex">
                  <Reveal delay={0.08 * i} className="flex w-full">
                    <m.div whileHover={{ y: -8 }} className="flex w-full">
                      <Link to="/packages" className={`group flex w-full items-center gap-6 rounded-[22px] p-6 sm:px-8 ${subtestStyle[subtest].soft}`}>
                        <span className={`w-24 shrink-0 font-display text-4xl font-bold sm:w-28 sm:text-5xl ${subtestStyle[subtest].ink}`}>{subtest}</span>
                        <span>
                          <span className="block text-xl font-bold underline-offset-4 group-hover:underline">{SUBTESTS[subtest].name}</span>
                          <span className="mt-1 block">{tryout?.questionIds.length} soal dalam {tryout?.durationMin} menit</span>
                        </span>
                      </Link>
                    </m.div>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
