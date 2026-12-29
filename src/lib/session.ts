import type { CatSession } from '../types'

/**
 * Cap waktu penyimpanan. Sisa waktu berhenti saat halaman CAT ditutup, jadi
 * `expiresAt` dihitung ulang di setiap penyimpanan: batas akhir jika sesi
 * diteruskan tanpa jeda sejak `lastSavedAt`.
 */
export function stampSession<T extends Pick<CatSession, 'remainingSec'>>(session: T, now = new Date()) {
  return {
    ...session,
    lastSavedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + session.remainingSec * 1000).toISOString(),
  }
}

/** Sesi yang baru dibuka tanpa dikerjakan tidak dianggap sedang berjalan. */
export const isStarted = ({ answers, timeSpent }: CatSession) =>
  Object.keys(answers).length > 0 || Object.values(timeSpent).reduce((a, b) => a + b, 0) > 60
