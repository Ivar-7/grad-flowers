import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import {
  ProductOverridesSchema,
  type ProductOverrides,
} from '../types/flower.schema'
import { SEEDED_FLOWERS } from './flower-catalog'

const OFFICIAL_PRODUCT_IDS = new Set(SEEDED_FLOWERS.map((flower) => flower.id))

/** Streams the admin's edits to the official bouquets, keyed by bouquet id. */
export function watchProductOverrides(
  onChange: (overrides: Map<string, ProductOverrides>) => void,
  onError: (error: Error) => void,
): () => void {
  return onSnapshot(
    collection(db, 'flowers'),
    (snapshot) => {
      const overrides = new Map<string, ProductOverrides>()
      for (const document of snapshot.docs) {
        if (!OFFICIAL_PRODUCT_IDS.has(document.id)) continue
        const parsed = ProductOverridesSchema.safeParse(document.data())
        if (parsed.success) overrides.set(document.id, parsed.data)
        else
          logError(normalizeError(parsed.error), {
            feature: 'flowers',
            action: 'readProduct',
            metadata: { id: document.id },
          })
      }
      onChange(overrides)
    },
    onError,
  )
}

/** Saves an official bouquet's editable fields. Admin only (enforced by Firestore rules). */
export async function saveProduct(
  id: string,
  overrides: unknown,
): Promise<void> {
  if (!OFFICIAL_PRODUCT_IDS.has(id)) throw new Error(`Unknown bouquet: ${id}`)
  await setDoc(doc(db, 'flowers', id), ProductOverridesSchema.parse(overrides))
}

/** Removes the admin's edits so the bouquet shows its original copy again. */
export function resetProduct(id: string): Promise<void> {
  return deleteDoc(doc(db, 'flowers', id))
}
