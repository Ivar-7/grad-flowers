import { useRequiredContext } from '@/shared/hooks/useRequiredContext'
import { whatsAppUrl } from '@/shared/utils/whatsapp'
import { ContentContext } from './content.context'
import type { SectionData, SectionId } from '../types/content.schema'

export function useSiteContent<K extends SectionId>(id: K): SectionData<K> {
  return useRequiredContext(ContentContext, 'useSiteContent', 'ContentProvider')
    .sections[id]
}

/** Admin-editable prices and limits (delivery fee, price bands, custom bouquet rules). */
export function usePricing() {
  return useSiteContent('pricing')
}

/** The brand name and WhatsApp contact, with a ready-made chat link builder. */
export function useBrand() {
  const brand = useSiteContent('brand')
  return {
    ...brand,
    buildWhatsAppUrl: (message?: string) =>
      whatsAppUrl(
        brand.whatsappNumber,
        message ??
          `Hi ${brand.name}, I would like to ask about graduation bouquets.`,
      ),
  }
}
