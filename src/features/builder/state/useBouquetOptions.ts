import { useLiveList } from '@/shared/hooks/useLiveList'
import { watchBouquetOptions } from '../api/builder.api'

const CONTEXT = { feature: 'builder', action: 'watchBouquetOptions' }

export function useBouquetOptions() {
  return useLiveList(
    watchBouquetOptions,
    CONTEXT,
    'Could not load the bouquet options. Please try again.',
  )
}
