import { catalog, createSeedUserData, legacyQuestionIds } from '../data/mockTryouts'
import { stampSession } from '../lib/session'
import type { Attempt, CatSession, UserData } from '../types'
import type { TryoutRepository } from './tryoutRepository'

export const LOCAL_STORAGE_KEY = 'ruang-skd:v1'
/** Jeda tiruan agar status loading terlihat seperti memakai backend. */
const READ_DELAY_MS = 280

const delay = () => new Promise((r) => setTimeout(r, READ_DELAY_MS))

/** Cadangan jika localStorage diblokir atau penuh. */
let memory: UserData | null = null

/** Versi awal belum menyimpan daftar soal, dan memakai `updatedAt` tanpa `expiresAt`. */
function upgradeSession({ updatedAt, ...s }: CatSession & { updatedAt?: string }): CatSession {
  const session = s.questionIds ? s : { ...s, questionIds: legacyQuestionIds(s.tryoutId) }
  return session.expiresAt ? session : stampSession(session, new Date(updatedAt ?? session.startedAt))
}

const upgrade = (data: UserData): UserData => ({
  ...data,
  // Try out bernama part dan bundling sudah tidak ada; hasilnya tetap bisa dibuka.
  attempts: data.attempts.map((a) => (/^(SKD Part|Bundling) \d/.test(a.title) ? { ...a, title: `Latihan SKD ${a.questionIds.length} soal` } : a)),
  sessions: data.sessions
    .map(upgradeSession)
    .filter((s) => s.questionIds.length > 0),
})

function read(): UserData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw) as Partial<UserData>
      if ([data.attempts, data.sessions, data.drillLogs, data.bookmarks].every(Array.isArray)) return upgrade(data as UserData)
    }
  } catch {
    // Data rusak atau tidak bisa diakses: pakai cadangan di bawah.
  }
  if (memory) return memory
  const seed = createSeedUserData()
  write(seed)
  return seed
}

function write(data: UserData) {
  memory = data
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Tetap jalan dengan data di memori.
  }
}

const withoutSession = (sessions: CatSession[], tryoutId: string) => sessions.filter((s) => s.tryoutId !== tryoutId)

export const localTryoutRepository: TryoutRepository = {
  async getCatalog() {
    await delay()
    return catalog
  },

  async getUserData() {
    await delay()
    return read()
  },

  async openSession(tryoutId) {
    await delay()
    const tryout = catalog.tryouts.find((t) => t.id === tryoutId)
    if (!tryout) return null
    const data = read()
    const existing = data.sessions.find((s) => s.tryoutId === tryoutId)
    // Sesi yang belum dijawab sama sekali dan masih memakai susunan soal lama dibuat ulang.
    const stale = existing && !Object.keys(existing.answers).length && existing.questionIds.join() !== tryout.questionIds.join()
    if (existing && !stale) return existing
    const now = new Date()
    const session: CatSession = stampSession({
      tryoutId,
      questionIds: tryout.questionIds,
      answers: {},
      doubtful: [],
      timeSpent: {},
      currentIndex: 0,
      remainingSec: tryout.durationMin * 60,
      startedAt: now.toISOString(),
    }, now)
    write({ ...data, sessions: [...withoutSession(data.sessions, tryoutId), session] })
    return session
  },

  // Ditulis sinkron sebelum promise selesai, jadi aman saat tab ditutup mendadak.
  async saveSession(session) {
    const data = read()
    const updated = stampSession(session)
    write({ ...data, sessions: [...withoutSession(data.sessions, session.tryoutId), updated] })
  },

  async submitSession(session) {
    const tryout = catalog.tryouts.find((t) => t.id === session.tryoutId)!
    const data = read()
    const attempt: Attempt = {
      id: `${session.tryoutId}-${Date.now().toString(36)}`,
      tryoutId: tryout.id,
      title: tryout.title,
      questionIds: session.questionIds,
      answers: session.answers,
      doubtful: session.doubtful,
      timeSpent: session.timeSpent,
      usedSec: tryout.durationMin * 60 - session.remainingSec,
      finishedAt: new Date().toISOString(),
    }
    write({
      ...data,
      attempts: [...data.attempts, attempt],
      sessions: withoutSession(data.sessions, session.tryoutId),
    })
    return attempt
  },

  async getAttempt(id) {
    await delay()
    return read().attempts.find((a) => a.id === id) ?? null
  },

  async logDrill(log) {
    const data = read()
    write({ ...data, drillLogs: [...data.drillLogs, log] })
  },

  async toggleBookmark(questionId) {
    const data = read()
    const bookmarks = data.bookmarks.includes(questionId)
      ? data.bookmarks.filter((id) => id !== questionId)
      : [...data.bookmarks, questionId]
    write({ ...data, bookmarks })
    return bookmarks
  },

  async resetToSeed() {
    write(createSeedUserData())
  },
}
