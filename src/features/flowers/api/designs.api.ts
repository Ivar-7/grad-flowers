import {
  collection,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import { parseDocs } from '@/shared/firebase/parse-docs'
import type { LiveSubscribe } from '@/shared/hooks/useLiveList'
import { DesignSchema } from '../types/design.schema'
import type { BouquetDesign } from '../types/design.types'
import { resolveBouquetPhoto } from './bouquet-photos'
import {
  isInProductRange,
  isProductId,
  type ProductRanges,
} from './flower-catalog'

/** Streams the published designs customers can order. */
export function watchPublishedDesigns(
  onChange: (designs: BouquetDesign[]) => void,
  onError: (error: Error) => void,
): () => void {
  return onSnapshot(
    query(collection(db, 'designs'), where('active', '==', true)),
    (snapshot) =>
      onChange(
        parseDocs(DesignSchema, snapshot.docs, {
          feature: 'flowers',
          action: 'readDesign',
        }).map((design) => resolveBouquetPhoto(design.category, design)),
      ),
    onError,
  )
}

/** Streams every design, including hidden ones, for the admin. */
export const watchAllDesigns: LiveSubscribe<BouquetDesign> = (
  onChange,
  onError,
) =>
  onSnapshot(
    collection(db, 'designs'),
    (snapshot) =>
      onChange(
        parseDocs(DesignSchema, snapshot.docs, {
          feature: 'flowers',
          action: 'readDesign',
        }).sort((a, b) => a.price - b.price),
      ),
    onError,
  )

/** Validates and saves a design. Admin only (enforced by Firestore rules). */
export async function saveDesign(design: unknown): Promise<void> {
  const { id, ...data } = DesignSchema.parse(design)
  await setDoc(doc(db, 'designs', id), data)
}

export function deleteDesign(id: string): Promise<void> {
  return deleteDoc(doc(db, 'designs', id))
}

/** Designs a buyer can order under a product, candy tiers priced as base design plus surcharge. */
export function getProductDesigns(
  designs: BouquetDesign[],
  productId: string,
  ranges: ProductRanges,
): BouquetDesign[] {
  if (!isProductId(productId)) return []
  const { base, surcharge } = ranges[productId]
  return designs
    .flatMap((design) => {
      if (!design.active) return []
      if (design.category === productId) return [design]
      if (design.category === base)
        return [{ ...design, price: design.price + surcharge }]
      return []
    })
    .filter(
      (design) =>
        isProductId(design.category) &&
        isInProductRange(ranges, productId, design.price),
    )
    .sort((a, b) => a.price - b.price)
}
