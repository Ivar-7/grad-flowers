import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  DEFAULT_GUIDE_FILTERS,
  countActiveGuideFilters,
  parseGuideFilters,
  serializeGuideFilters,
  type GuideFilters,
} from './guideFilters'

/** The guide's filters, kept in the URL so searches can be shared. */
export function useGuideFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseGuideFilters(params), [params])

  const update = useCallback(
    (patch: Partial<GuideFilters>) =>
      setParams(
        (current) =>
          serializeGuideFilters({ ...parseGuideFilters(current), ...patch }),
        { replace: true },
      ),
    [setParams],
  )

  const clear = useCallback(
    () =>
      setParams(
        (current) =>
          serializeGuideFilters({
            ...DEFAULT_GUIDE_FILTERS,
            sort: parseGuideFilters(current).sort,
          }),
        { replace: true },
      ),
    [setParams],
  )

  return {
    filters,
    update,
    clear,
    activeCount: countActiveGuideFilters(filters),
  }
}
