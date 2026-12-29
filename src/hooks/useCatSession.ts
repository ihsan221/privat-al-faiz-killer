import { useCallback, useEffect, useRef, useState } from 'react'
import { repository } from '../services'
import type { Attempt, CatSession, OptionKey } from '../types'

/**
 * State satu sesi CAT: timer, jawaban, navigasi, auto-save, dan pengumpulan.
 * Waktu dihitung dari selisih jam, jadi tetap akurat saat tab di latar belakang,
 * dan berhenti saat halaman ditutup.
 */
export function useCatSession(initial: CatSession, questionIds: string[], onSubmitted: (a: Attempt) => void) {
  const [session, setSession] = useState(initial)
  const latest = useRef(session)
  latest.current = session
  const submitted = useRef(false)
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'failed'>('idle')

  const submit = useCallback(async () => {
    if (submitted.current) return
    submitted.current = true
    setSubmitState('sending')
    try {
      onSubmitted(await repository.submitSession(latest.current))
    } catch {
      // Jawaban tetap ada di state dan browser, jadi pengumpulan bisa diulang.
      submitted.current = false
      setSubmitState('failed')
    }
  }, [onSubmitted])

  useEffect(() => {
    let last = Date.now()
    const timer = setInterval(() => {
      if (submitted.current) return
      const now = Date.now()
      const elapsed = Math.max(0, (now - last) / 1000)
      last = now
      setSession((s) => {
        const used = Math.min(elapsed, s.remainingSec)
        const id = questionIds[s.currentIndex]
        return {
          ...s,
          remainingSec: s.remainingSec - used,
          timeSpent: { ...s.timeSpent, [id]: (s.timeSpent[id] ?? 0) + used },
        }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [questionIds])

  // Auto-save setiap jawaban, tanda ragu, perpindahan soal, dan detik timer.
  useEffect(() => {
    if (!submitted.current) void repository.saveSession(session)
  }, [session])

  useEffect(() => {
    if (session.remainingSec <= 0) void submit()
  }, [session.remainingSec, submit])

  const dismissSubmit = useCallback(() => setSubmitState((s) => (s === 'failed' ? 'idle' : s)), [])

  const currentId = questionIds[session.currentIndex]

  const goTo = useCallback(
    (index: number) =>
      setSession((s) => ({ ...s, currentIndex: Math.min(questionIds.length - 1, Math.max(0, index)) })),
    [questionIds.length],
  )

  const answer = useCallback(
    (key: OptionKey) => setSession((s) => ({ ...s, answers: { ...s.answers, [currentId]: key } })),
    [currentId],
  )

  const clearAnswer = useCallback(
    () =>
      setSession((s) => {
        const { [currentId]: _removed, ...answers } = s.answers
        return { ...s, answers }
      }),
    [currentId],
  )

  const toggleDoubtful = useCallback(
    () =>
      setSession((s) => ({
        ...s,
        doubtful: s.doubtful.includes(currentId)
          ? s.doubtful.filter((id) => id !== currentId)
          : [...s.doubtful, currentId],
      })),
    [currentId],
  )

  return { session, goTo, answer, clearAnswer, toggleDoubtful, submit, submitState, dismissSubmit }
}
