import type { Attempt, Catalog, CatSession, DrillLog, UserData } from '../types'

/**
 * Kontrak akses data. UI hanya bergantung pada interface ini; implementasinya
 * (Supabase atau localStorage) dipilih di `index.ts`.
 */
export interface TryoutRepository {
  getCatalog(): Promise<Catalog>
  getUserData(): Promise<UserData>
  /** Lanjutkan sesi yang ada, atau buat baru. `null` jika try out tidak ditemukan. */
  openSession(tryoutId: string): Promise<CatSession | null>
  saveSession(session: CatSession): Promise<void>
  /** Simpan hasil dan tutup sesi. */
  submitSession(session: CatSession): Promise<Attempt>
  getAttempt(id: string): Promise<Attempt | null>
  logDrill(log: DrillLog): Promise<void>
  /** Mengembalikan daftar id soal yang ditandai setelah perubahan. */
  toggleBookmark(questionId: string): Promise<string[]>
  /** Hanya ada di penyimpanan lokal, yang memakai data contoh. */
  resetToSeed?(): Promise<void>
}
