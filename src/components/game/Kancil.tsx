import { Costume } from './Costume'

export type Mood = 'senang' | 'sorak' | 'mikir'

const LINE = '#4a2a14'
const FUR = '#c4773a'

/** Kancil, teman belajar. Dengan `level`, ia memakai kostum level itu. Tidak pernah muncul di ruang try out. */
export function Kancil({ mood = 'senang', level, className = '' }: { mood?: Mood; level?: number; className?: string }) {
  const cheer = mood === 'sorak'
  return (
    <svg viewBox={level === undefined ? '0 0 200 210' : '0 -26 200 236'} aria-hidden className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Lengan di belakang badan */}
      {cheer ? (
        <g stroke={LINE} strokeWidth="5">
          <path d="M58 158C34 148 24 128 20 106l17-5c5 18 14 30 32 37z" fill="#fff" />
          <path d="M142 158c24-10 34-30 38-52l-17-5c-5 18-14 30-32 37z" fill="#fff" />
          <circle cx="27" cy="97" r="12" fill={FUR} /><circle cx="173" cy="97" r="12" fill={FUR} />
        </g>
      ) : null}
      {/* Badan berkemeja putih */}
      <path d="M52 208c-2-40 14-66 48-66s50 26 48 66z" fill="#fff" stroke={LINE} strokeWidth="5" />
      <path d="M92 146h16l-4 12 6 34-10 12-10-12 6-34z" fill="#12303a" />
      <path d="M78 146l18 14M122 146l-18 14" stroke={LINE} strokeWidth="5" />
      {/* Telinga */}
      <path d="M52 62C28 58 12 38 14 18c22-2 44 12 52 32z" fill={FUR} stroke={LINE} strokeWidth="5" />
      <path d="M148 62c24-4 40-24 38-44-22-2-44 12-52 32z" fill={FUR} stroke={LINE} strokeWidth="5" />
      <path d="M50 50c-13-4-21-13-24-22 13 1 24 8 30 17zM150 50c13-4 21-13 24-22-13 1-24 8-30 17z" fill="#f6c9a6" />
      {/* Kepala */}
      <path d="M100 28c36 0 56 24 56 56 0 24-14 38-28 50-8 8-16 14-28 14s-20-6-28-14C58 122 44 108 44 84c0-32 20-56 56-56z" fill={FUR} stroke={LINE} strokeWidth="5" />
      <path d="M100 32c-9 14-9 34-6 52h12c3-18 3-38-6-52z" fill="#8a4c20" />
      <path d="M100 94c18 0 30 12 26 28-4 13-15 22-26 22s-22-9-26-22c-4-16 8-28 26-28z" fill="#fff1e0" />
      {/* Mata */}
      {cheer ? (
        <path d="M58 88q12-15 24 0M118 88q12-15 24 0" stroke={LINE} strokeWidth="6" />
      ) : (
        <>
          <ellipse cx="70" cy="84" rx="13" ry="15" fill="#fff" stroke={LINE} strokeWidth="4" />
          <ellipse cx="130" cy="84" rx="13" ry="15" fill="#fff" stroke={LINE} strokeWidth="4" />
          <circle cx={mood === 'mikir' ? 74 : 72} cy={mood === 'mikir' ? 78 : 86} r="8" fill="#22150b" />
          <circle cx={mood === 'mikir' ? 134 : 128} cy={mood === 'mikir' ? 78 : 86} r="8" fill="#22150b" />
          <circle cx="75" cy="81" r="3" fill="#fff" /><circle cx="131" cy="81" r="3" fill="#fff" />
        </>
      )}
      {mood === 'mikir' && <path d="M58 62l20-4M122 56l20 6" stroke={LINE} strokeWidth="5" />}
      {/* Moncong */}
      <path d="M89 104q11-7 22 0-2 11-11 11t-11-11z" fill="#22150b" />
      {cheer ? <path d="M86 122q14 6 28 0-2 16-14 16t-14-16z" fill="#a8322a" stroke={LINE} strokeWidth="4" />
        : mood === 'mikir' ? <path d="M92 130q9-5 17 1" stroke={LINE} strokeWidth="5" />
        : <path d="M86 122q14 13 28 0" stroke={LINE} strokeWidth="5" />}
      {mood === 'mikir' && (
        <g stroke={LINE} strokeWidth="5">
          <path d="M144 200c6-22-2-36-18-44" /><circle cx="122" cy="152" r="11" fill={FUR} />
        </g>
      )}
      {level !== undefined && <Costume level={level} />}
    </svg>
  )
}
