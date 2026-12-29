import { useEffect, useState } from 'react'
import { repository } from '../services'

const CHANGED = 'ruang-skd:bookmarks'

export function useBookmarks(initial: string[]) {
  const [bookmarks, setBookmarks] = useState(initial)
  const toggle = async (id: string) => {
    try {
      const next = await repository.toggleBookmark(id)
      setBookmarks(next)
      window.dispatchEvent(new CustomEvent(CHANGED, { detail: next.length }))
    } catch {
      // Gagal tersimpan: tampilan tetap menunjukkan keadaan terakhir yang benar.
    }
  }
  return { bookmarks, toggle }
}

/** Jumlah soal ditandai untuk navigasi, ikut berubah saat tombol Tandai ditekan. */
export function useBookmarkCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let active = true
    repository.getUserData().then((u) => active && setCount(u.bookmarks.length), () => {})
    const onChange = (e: Event) => setCount((e as CustomEvent<number>).detail)
    window.addEventListener(CHANGED, onChange)
    return () => {
      active = false
      window.removeEventListener(CHANGED, onChange)
    }
  }, [])
  return count
}
