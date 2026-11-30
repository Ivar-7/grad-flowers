import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import { logError, normalizeError } from '@/shared/errors'
import { DesignSchema } from '../types/design.schema'
import type { BouquetDesign } from '../types/design.types'
import { isProductId, PRODUCT_RANGES } from './flower-catalog'

export function watchDesigns(
  includeInactive: boolean,
  onChange: (designs: BouquetDesign[]) => void,
  onError: (error: Error) => void,
): () => void {
  const designs = collection(db, 'designs')
  return onSnapshot(
    includeInactive ? designs : query(designs, where('active', '==', true)),
    (snapshot) => {
      const valid = snapshot.docs.flatMap((document) => {
        const result = DesignSchema.safeParse({
          ...document.data(),
          id: document.id,
        })
        if (result.success) return [result.data]
        logError(normalizeError(result.error), {
          feature: 'flowers',
          action: 'readDesign',
          metadata: { id: document.id },
        })
        return []
      })
      onChange(
        valid.sort(
          (a, b) => a.price - b.price || a.nickname.localeCompare(b.nickname),
        ),
      )
    },
    onError,
  )
}

export async function saveDesign(design: BouquetDesign): Promise<void> {
  const { id, ...data } = DesignSchema.parse(design)
  await setDoc(doc(db, 'designs', id), data)
}

export function getProductDesigns(
  designs: BouquetDesign[],
  productId: string,
): BouquetDesign[] {
  if (!isProductId(productId)) return []
  const { base, surcharge } = PRODUCT_RANGES[productId]
  return designs
    .flatMap((design) => {
      if (!design.active) return []
      if (design.category === productId) return [design]
      if (design.category === base)
        return [{ ...design, price: design.price + surcharge }]
      return []
    })
    .sort((a, b) => a.price - b.price)
}
