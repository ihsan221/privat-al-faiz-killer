import { useAccount } from '../components/auth/account'
import { Faq } from '../components/home/Faq'
import { HomeHeader } from '../components/home/HomeHeader'
import { HomeHero } from '../components/home/HomeHero'
import { HomeMotion, Reveal } from '../components/home/HomeMotion'
import { PackageShowcase } from '../components/home/PackageShowcase'
import { RankClimb } from '../components/home/RankClimb'
import { RoomScene } from '../components/home/RoomScene'
import { ScoreTable } from '../components/home/ScoreTable'
import { Story } from '../components/home/Story'
import { TopicMarquee } from '../components/home/TopicMarquee'
import { TrySection } from '../components/home/TrySection'
import { ButtonLink } from '../components/ui/Button'
// Beranda terbuka sebelum masuk, jadi memakai katalog bawaan, bukan data akun.
import { catalog } from '../data/mockTryouts'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { inBank } from '../lib/bank'

const bank = catalog.questions.filter(inBank)

/** Satu contoh singkat dari tiap subtes. */
const samples = ['Bela Negara', 'Berhitung', 'Sosial Budaya'].flatMap(
  (topic) => bank.find((q) => q.topic === topic && !q.figure) ?? [],
)

export default function HomePage() {
  useDocumentTitle('Try out SKD CPNS')
  const { status } = useAccount()
  return (
    <HomeMotion>
      <a href="#isi" className="sr-only z-50 bg-pencil px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3">Lewati ke isi</a>
      <HomeHeader />
      <main id="isi" tabIndex={-1} className="outline-none">
        <HomeHero catalog={catalog} samples={samples} />
        <TopicMarquee questions={bank} />
        <Story />
        <RankClimb />
        <ScoreTable questions={bank} />
        <TrySection samples={samples} />
        <PackageShowcase catalog={catalog} />
        <Faq />
        <RoomScene>
          <Reveal>
            <h2 className="text-5xl font-bold leading-none sm:text-7xl">Kursimu masih kosong</h2>
            <p className="mx-auto mt-5 max-w-xl text-xl">{status === 'masuk' ? 'Pilih try out dan lanjutkan latihanmu hari ini.' : 'Masuk, pilih try out, dan kerjakan soal pertamamu hari ini.'}</p>
            <ButtonLink to={status === 'masuk' ? '/progres' : '/masuk'} className="mb-12 mt-7 !rounded-full !px-9 !py-4 !text-lg">
              {status === 'masuk' ? 'Buka dashboard' : 'Masuk sekarang'}
            </ButtonLink>
          </Reveal>
        </RoomScene>
      </main>
      <footer className="border-t-[3px] border-blue-950 bg-blue-900 text-blue-50">
        <p className="wrap py-7 text-sm">Ambang batas mengikuti Kepmenpanrb 674/2026, kebutuhan umum. Soal di sini adalah soal latihan, bukan soal resmi BKN.</p>
      </footer>
    </HomeMotion>
  )
}
