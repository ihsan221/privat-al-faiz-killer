import type { Question } from '../types'

/** Nomor terakhir soal lama. Soal itu hanya disimpan agar hasil try out terdahulu tetap terbaca. */
const LAST_ARCHIVED = { TWK: 30, TIU: 35, TKP: 45 }

/** Figural tiu-64 sampai tiu-77 diganti sembilan soal tiu-78 sampai tiu-86; dua soal kecukupan data ikut diarsipkan agar TIU tetap 35. */
const REPLACED = new Set(['tiu-57', 'tiu-59', ...Array.from({ length: 14 }, (_, i) => `tiu-${64 + i}`)])

/** Soal yang masih dipakai untuk try out, drill, dan bank soal. */
export const inBank = (q: Question) => Number(q.id.split('-')[1]) > LAST_ARCHIVED[q.subtest] && !REPLACED.has(q.id)
