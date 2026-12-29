import { HeartHandshake, Landmark, Shapes } from 'lucide-react'
import type { SubtestId } from '../../types'

const icons = { TWK: Landmark, TIU: Shapes, TKP: HeartHandshake }

export function SubtestIcon({ subtest, size = 16 }: { subtest: SubtestId; size?: number }) {
  const Icon = icons[subtest]
  return <Icon size={size} strokeWidth={1.75} aria-hidden className="shrink-0" />
}
