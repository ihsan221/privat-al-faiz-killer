import type { SupabaseClient } from '@supabase/supabase-js'
import { stampSession } from '../../lib/session'
import type { Catalog, CatSession, DrillLog } from '../../types'
import type { TryoutRepository } from '../tryoutRepository'
import {
  fromSession, toAttempt, toPackage, toQuestion, toSession, toTryout,
  type AttemptRow, type DrillRow, type PackageRow, type QuestionRow, type SessionRow, type TryoutRow,
} from './rows'
import { createSessionSync } from './sessionSync'

/** Batas baris bawaan API Supabase dalam satu permintaan. */
const PAGE_SIZE = 1000

const SESSION_COLUMNS =
  'tryout_id, question_ids, answers, doubtful, time_spent, current_index, remaining_sec, started_at, updated_at'
const ATTEMPT_COLUMNS =
  'id, tryout_id, title, question_ids, answers, doubtful, time_spent, used_sec, finished_at'

interface Result<T> {
  data: T | null
  error: { message: string } | null
}

function unwrap<T>({ data, error }: Result<T>): T {
  if (error) throw new Error(error.message)
  return data as T
}

/** Ambil semua halaman, karena riwayat bisa melewati batas satu permintaan. */
async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<Result<unknown>>): Promise<T[]> {
  const rows: T[] = []
  for (;;) {
    const batch = unwrap(await page(rows.length, rows.length + PAGE_SIZE - 1)) as T[]
    rows.push(...batch)
    if (batch.length < PAGE_SIZE) return rows
  }
}

export function createSupabaseTryoutRepository(client: SupabaseClient): TryoutRepository {
  const getUserId = async () => {
    const { data } = await client.auth.getSession()
    if (!data.session) throw new Error('Belum masuk')
    return data.session.user.id
  }
  const sync = createSessionSync(client, getUserId)

  /** Katalog jarang berubah, jadi cukup dimuat sekali per kunjungan. */
  let catalog: Promise<Catalog> | null = null

  async function loadCatalog(): Promise<Catalog> {
    const [questions, tryouts, packages] = await Promise.all([
      fetchAll<QuestionRow>((from, to) =>
        client.from('questions')
          .select('id, subtest, topic, stem, options, answer, weights, explanation, figure, option_figures')
          .order('position').order('id').range(from, to)),
      fetchAll<TryoutRow>((from, to) =>
        client.from('tryouts').select('id, title, duration_min, tryout_questions(question_id, position)')
          .order('position').order('id').range(from, to)),
      fetchAll<PackageRow>((from, to) =>
        client.from('packages')
          .select('id, title, description, subtests, updated_on, package_tryouts(tryout_id, position)')
          .order('position').order('id').range(from, to)),
    ])
    return { questions: questions.map(toQuestion), tryouts: tryouts.map(toTryout), packages: packages.map(toPackage) }
  }

  const findSession = async (tryoutId: string) => {
    const row = unwrap(
      await client.from('cat_sessions').select(SESSION_COLUMNS).eq('tryout_id', tryoutId).maybeSingle(),
    ) as SessionRow | null
    return row && sync.newest(toSession(row))
  }

  /** Dipakai ulang jika pengumpulan diulang, supaya hasilnya tidak tersimpan dua kali. */
  const attemptIds = new Map<string, string>()

  const repository: TryoutRepository = {
    getCatalog() {
      catalog ??= loadCatalog().catch((error) => {
        catalog = null
        throw error
      })
      return catalog
    },

    async getUserData() {
      const [attempts, sessions, drills, bookmarks] = await Promise.all([
        fetchAll<AttemptRow>((from, to) =>
          client.from('attempts').select(ATTEMPT_COLUMNS).order('finished_at').order('id').range(from, to)),
        fetchAll<SessionRow>((from, to) =>
          client.from('cat_sessions').select(SESSION_COLUMNS).order('tryout_id').range(from, to)),
        fetchAll<DrillRow>((from, to) =>
          client.from('drill_logs').select('question_id, answer, answered_at').order('id').range(from, to)),
        fetchAll<{ question_id: string }>((from, to) =>
          client.from('bookmarks').select('question_id').order('question_id').range(from, to)),
      ])
      return {
        attempts: attempts.map(toAttempt),
        sessions: await Promise.all(sessions.map((s) => sync.newest(toSession(s)))),
        drillLogs: drills.map<DrillLog>((d) => ({ questionId: d.question_id, answer: d.answer, at: d.answered_at })),
        bookmarks: bookmarks.map((b) => b.question_id),
      }
    },

    async openSession(tryoutId) {
      const { tryouts } = await repository.getCatalog()
      const tryout = tryouts.find((t) => t.id === tryoutId)
      if (!tryout) return null
      const existing = await findSession(tryoutId)
      if (existing) return existing

      const now = new Date()
      const created: CatSession = stampSession({
        tryoutId,
        questionIds: tryout.questionIds,
        answers: {},
        doubtful: [],
        timeSpent: {},
        currentIndex: 0,
        remainingSec: tryout.durationMin * 60,
        startedAt: now.toISOString(),
      }, now)
      // Jika tab lain membuatnya bersamaan, sesi pertama yang dipakai.
      unwrap(
        await client.from('cat_sessions')
          .upsert(fromSession(created), { onConflict: 'user_id,tryout_id', ignoreDuplicates: true }),
      )
      return findSession(tryoutId)
    },

    saveSession: (session) => sync.save(stampSession(session)),

    async submitSession(session) {
      const key = `${session.tryoutId}@${session.startedAt}`
      const id = attemptIds.get(key) ?? crypto.randomUUID()
      attemptIds.set(key, id)
      await sync.settle()
      const rows = unwrap(
        await client.rpc('submit_session', { p_attempt_id: id, p_session: fromSession(session) }),
      ) as AttemptRow[]
      if (!rows.length) throw new Error('Try out tidak ditemukan')
      await sync.close(session)
      return toAttempt(rows[0])
    },

    async getAttempt(id) {
      // Id dari penyimpanan lokal bukan UUID dan akan ditolak database.
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null
      const row = unwrap(
        await client.from('attempts').select(ATTEMPT_COLUMNS).eq('id', id).maybeSingle(),
      ) as AttemptRow | null
      return row && toAttempt(row)
    },

    async logDrill(log) {
      unwrap(
        await client.from('drill_logs').insert({ question_id: log.questionId, answer: log.answer, answered_at: log.at }),
      )
    },

    async toggleBookmark(questionId) {
      const removed = unwrap(
        await client.from('bookmarks').delete().eq('question_id', questionId).select('question_id'),
      ) as unknown[]
      if (!removed.length) unwrap(await client.from('bookmarks').insert({ question_id: questionId }))
      const rows = await fetchAll<{ question_id: string }>((from, to) =>
        client.from('bookmarks').select('question_id').order('question_id').range(from, to))
      return rows.map((r) => r.question_id)
    },
  }
  return repository
}
