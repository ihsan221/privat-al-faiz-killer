import { useEffect, useState } from 'react'
import { getStreak } from '../lib/analytics'
import { buildGame, type GameData } from '../lib/game'
import { repository } from '../services'

const CHANGED = 'ruang-skd:progres'
export const notifyProgress = () => window.dispatchEvent(new Event(CHANGED))

/** XP dan streak untuk kepala halaman. */
export function useGame() {
  const [game, setGame] = useState<(GameData & { streak: ReturnType<typeof getStreak> }) | null>(null)
  useEffect(() => {
    let active = true
    const load = () => {
      Promise.all([repository.getCatalog(), repository.getUserData()]).then(
        ([catalog, user]) => active && setGame({ ...buildGame(user, catalog.questions), streak: getStreak(user) }),
        () => {},
      )
    }
    load()
    window.addEventListener(CHANGED, load)
    return () => {
      active = false
      window.removeEventListener(CHANGED, load)
    }
  }, [])
  return game
}
