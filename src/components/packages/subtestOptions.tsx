import type { SubtestFilter } from '../../lib/filters'
import { SUBTEST_ORDER } from '../../lib/scoring'
import { SubtestIcon } from '../ui/SubtestIcon'

export const subtestOptions = [
  { value: 'semua' as SubtestFilter, label: 'Semua' },
  ...SUBTEST_ORDER.map((id) => ({ value: id as SubtestFilter, label: id, icon: <SubtestIcon subtest={id} /> })),
]
