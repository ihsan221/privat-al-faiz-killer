import type { SubtestId } from '../types'

interface SubtestStyle {
  fill: string
  soft: string
  ink: string
  /** Latar lembut beserta warna teks yang terbaca di atasnya. */
  block: string
  hex: string
}

/** Kelas Tailwind per subtes. Ditulis lengkap supaya ikut terbaca saat build. */
export const subtestStyle: Record<SubtestId, SubtestStyle> = {
  TWK: { fill: 'bg-twk', soft: 'bg-twk-soft', ink: 'text-twk-ink', block: 'bg-twk-soft text-twk-ink', hex: '#0a74c4' },
  TIU: { fill: 'bg-tiu', soft: 'bg-tiu-soft', ink: 'text-tiu-ink', block: 'bg-tiu-soft text-tiu-ink', hex: '#0b8a63' },
  TKP: { fill: 'bg-tkp', soft: 'bg-tkp-soft', ink: 'text-tkp-ink', block: 'bg-tkp-soft text-tkp-ink', hex: '#e07b00' },
}
