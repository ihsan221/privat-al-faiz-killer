import type { SupabaseClient } from '@supabase/supabase-js'
import type { CatSession } from '../../types'
import { fromSession } from './rows'

/** Jeda setelah jawaban berubah, dan jarak kirim saat hanya timer yang berjalan. */
const ANSWER_DELAY_MS = 600
const TIMER_DELAY_MS = 15_000
const RETRY_DELAY_MS = 5_000

const MIRROR_PREFIX = 'ruang-skd:sesi:'

const contentOf = (s: CatSession) => JSON.stringify([s.tryoutId, s.answers, s.doubtful, s.currentIndex])
const identityOf = (s: CatSession) => `${s.tryoutId}@${s.startedAt}`

/**
 * Menyimpan sesi CAT tanpa membebani jaringan. Setiap perubahan langsung dicatat di
 * browser, lalu dikirim ke Supabase secara berkala. Jika koneksi putus atau tab
 * tertutup, catatan di browser dipakai saat sesi dibuka lagi.
 */
export function createSessionSync(client: SupabaseClient, getUserId: () => Promise<string>) {
  let pending: CatSession | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let dueAt = Infinity
  let lastContent = ''
  /** Pengiriman berjalan berurutan supaya data lama tidak menimpa data baru. */
  let queue: Promise<void> = Promise.resolve()
  const closed = new Set<string>()

  const mirrorKey = async (tryoutId: string) => `${MIRROR_PREFIX}${await getUserId()}:${tryoutId}`

  async function writeMirror(session: CatSession) {
    const key = await mirrorKey(session.tryoutId)
    if (closed.has(identityOf(session))) return
    try {
      localStorage.setItem(key, JSON.stringify(session))
    } catch {
      // Tanpa catatan lokal pun sesi tetap terkirim berkala.
    }
  }

  function schedule(delay: number) {
    const target = Date.now() + delay
    if (target >= dueAt) return
    clearTimeout(timer)
    dueAt = target
    timer = setTimeout(flush, delay)
  }

  function flush() {
    clearTimeout(timer)
    dueAt = Infinity
    const session = pending
    pending = null
    if (!session) return
    queue = queue.then(async () => {
      if (closed.has(identityOf(session))) return
      const { tryout_id, started_at, ...changes } = fromSession(session)
      // `update`, bukan `upsert`: sesi yang sudah dikumpulkan di perangkat lain tidak hidup lagi.
      const { error } = await client
        .from('cat_sessions').update(changes).eq('tryout_id', tryout_id).eq('started_at', started_at)
      if (error && !closed.has(identityOf(session))) {
        pending ??= session
        schedule(RETRY_DELAY_MS)
      }
    })
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })

  return {
    async save(session: CatSession) {
      if (closed.has(identityOf(session))) return
      if (pending && identityOf(pending) !== identityOf(session)) flush()
      pending = session
      const content = contentOf(session)
      schedule(content === lastContent ? TIMER_DELAY_MS : ANSWER_DELAY_MS)
      lastContent = content
      await writeMirror(session)
    },

    /** Pilih catatan browser jika lebih baru daripada data di server. */
    async newest(remote: CatSession): Promise<CatSession> {
      try {
        const raw = localStorage.getItem(await mirrorKey(remote.tryoutId))
        const mirror = raw ? (JSON.parse(raw) as CatSession) : null
        if (mirror && mirror.startedAt === remote.startedAt && mirror.lastSavedAt > remote.lastSavedAt) return mirror
      } catch {
        // Catatan rusak: pakai data server.
      }
      return remote
    },

    /** Tunggu kiriman yang sedang berjalan, tanpa mengirim yang tertunda. */
    async settle() {
      clearTimeout(timer)
      dueAt = Infinity
      pending = null
      await queue
    },

    async close(session: CatSession) {
      closed.add(identityOf(session))
      pending = null
      localStorage.removeItem(await mirrorKey(session.tryoutId))
    },
  }
}
