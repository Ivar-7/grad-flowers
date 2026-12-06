import { useRequiredContext } from '@/shared/hooks/useRequiredContext'
import { CatalogContext } from './catalog.context'

export function useCatalog() {
  return useRequiredContext(CatalogContext, 'useCatalog', 'CatalogProvider')
}
