import type { SupabaseClient } from '@supabase/supabase-js'
import { createSeedUserData } from '../../data/mockTryouts'
import type { UserData } from '../../types'
import { LOCAL_STORAGE_KEY } from '../localTryoutRepository'

const DONE_KEY = 'ruang-skd:sudah-dipindah'

/** Progres nyata di browser ini, tanpa data contoh. `null` jika tidak ada atau sudah dipindah. */
export function readLocalProgress(): Pick<UserData, 'attempts' | 'drillLogs' | 'bookmarks'> | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw || localStorage.getItem(DONE_KEY)) return null
    const data = JSON.parse(raw) as UserData
    const seed = createSeedUserData()
    // Waktu data contoh selalu bulat ke detik; jawaban nyata membawa milidetik.
    const isSample = (iso: string) => iso.endsWith(':15:00.000Z')
    const attempts = data.attempts.filter((a) => !a.id.startsWith('contoh-'))
    const drillLogs = data.drillLogs.filter((d) => !isSample(d.at))
    const bookmarks = data.bookmarks.filter((id) => !seed.bookmarks.includes(id))
    return attempts.length || drillLogs.length || bookmarks.length ? { attempts, drillLogs, bookmarks } : null
  } catch {
    return null
  }
}

export const dismissLocalProgress = () => localStorage.setItem(DONE_KEY, '1')

export async function importLocalProgress(client: SupabaseClient) {
  const data = readLocalProgress()
  if (!data) return
  const { error } = await client.rpc('import_progress', {
    p_data: {
      attempts: data.attempts.map((a) => ({
        tryout_id: a.tryoutId,
        title: a.title,
        question_ids: a.questionIds,
        answers: a.answers,
        doubtful: a.doubtful,
        time_spent: a.timeSpent,
        used_sec: a.usedSec,
        finished_at: a.finishedAt,
      })),
      drill_logs: data.drillLogs.map((d) => ({ question_id: d.questionId, answer: d.answer, answered_at: d.at })),
      bookmarks: data.bookmarks,
    },
  })
  if (error) throw new Error(error.message)
  dismissLocalProgress()
}
