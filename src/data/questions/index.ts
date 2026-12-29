import type { Question } from '../../types'
import { tiu } from './tiu'
import { tiuFigural } from './tiuFigural'
import { tiuOrnamen } from './tiuOrnamen'
import { tiuTerbaru } from './tiuTerbaru'
import { tkp } from './tkp'
import { tkpTerbaru } from './tkpTerbaru'
import { twk } from './twk'
import { twkTerbaru } from './twkTerbaru'

/** Urutan materi di Kepmenpanrb 674/2026, dipakai untuk urutan soal di dalam try out. */
const TOPIC_ORDER = [
  'Nasionalisme', 'Integritas', 'Bela Negara', 'Konsensus Kebangsaan', 'Bahasa Indonesia',
  'Silogisme', 'Penalaran Induktif', 'Analitis', 'Berhitung', 'Deret Angka', 'Perbandingan Kuantitatif', 'Soal Cerita', 'Figural',
  'Pelayanan Publik', 'Jejaring Kerja', 'Sosial Budaya', 'Teknologi Informasi', 'Profesionalisme', 'Anti Radikalisme',
]

/**
 * Soal buatan sendiri. Berkas `*Terbaru` dan `tiuOrnamen` berisi satu paket resmi (30 TWK, 35 TIU, 45 TKP) yang dipakai
 * di seluruh aplikasi. Berkas lama adalah arsip untuk membaca hasil terdahulu; lihat `inBank`.
 */
export const questions: Question[] = [...twk, ...tiu, ...tkp, ...twkTerbaru, ...tiuTerbaru, ...tiuFigural, ...tiuOrnamen, ...tkpTerbaru].sort(
  (a, b) => TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic),
)
