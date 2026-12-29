import type { Question } from '../../types'

/** Semua topik di bank soal, berjalan pelan. Berhenti saat disentuh kursor. */
export function TopicMarquee({ questions }: { questions: Question[] }) {
  const topics = [...new Map(questions.map((q) => [q.topic, q.subtest]))]
  return (
    <div className="group overflow-hidden border-y-[3px] border-blue-950 bg-sun py-3.5">
      <div className="flex w-max motion-safe:animate-[jalan_55s_linear_infinite] group-hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} aria-label={copy ? undefined : 'Topik yang dilatih'} className="flex">
            {topics.map(([topic, subtest]) => (
              <li key={topic} className="flex items-center gap-3 whitespace-nowrap pr-9 text-xl font-bold font-display">
                <span className={`rounded-full px-2.5 py-0.5 text-sm text-white ${{ TWK: 'bg-twk-ink', TIU: 'bg-tiu-ink', TKP: 'bg-tkp-ink' }[subtest]}`}>{subtest}</span>
                {topic}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
