import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  parseFilters,
  serializeFilters,
  type CatalogFilters,
} from './catalogFilters'

/** The catalogue's filters, kept in the URL so searches can be shared and survive reloads. */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  const update = useCallback(
    (patch: Partial<CatalogFilters>) =>
      setParams(
        (current) => serializeFilters({ ...parseFilters(current), ...patch }),
        { replace: true },
      ),
    [setParams],
  )

  const clear = useCallback(
    () =>
      setParams(
        (current) => {
          const { sort, view } = parseFilters(current)
          return serializeFilters({ ...DEFAULT_FILTERS, sort, view })
        },
        { replace: true },
      ),
    [setParams],
  )

  return { filters, update, clear, activeCount: countActiveFilters(filters) }
}
