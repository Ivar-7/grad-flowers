import { useLiveList } from '@/shared/hooks/useLiveList'
import { watchFlowerTypes } from '../api/guide.api'

const CONTEXT = { feature: 'guide', action: 'watchFlowerTypes' }

export function useFlowerTypes() {
  return useLiveList(
    watchFlowerTypes,
    CONTEXT,
    'Could not load the flower guide. Please try again.',
  )
}
