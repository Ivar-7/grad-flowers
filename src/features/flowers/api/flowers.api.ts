import {
  collection,
  writeBatch,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from '@/shared/firebase/firebase'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { logError } from '@/shared/errors/error-logger'
import { FlowerSchema, FlowersListSchema } from '../types/flower.schema'
import type { Flower, FlowerCategory } from '../types/flower.types'

import { SEEDED_FLOWERS } from './flower-catalog'

export { SEEDED_FLOWERS } from './flower-catalog'

const OFFICIAL_PRODUCT_IDS = new Set(SEEDED_FLOWERS.map((flower) => flower.id))

function applyCatalogDefaults(seed: Flower, remote: Flower): Flower {
  return {
    ...seed,
    inStock: remote.inStock,
    imageUrl: remote.imageUrl.includes('images.unsplash.com')
      ? seed.imageUrl
      : remote.imageUrl,
    imageAlt: remote.imageAlt ?? seed.imageAlt,
  }
}

function filterCatalogItems(
  items: Flower[],
  category?: FlowerCategory,
  schoolColor?: string,
): Flower[] {
  let data = [...items].sort((a, b) => a.price - b.price)

  if (category === 'bestsellers') {
    data = data.filter((item) => item.isFeatured)
  } else if (category && category !== 'all') {
    data = data.filter((item) => item.category === category)
  }

  if (schoolColor && schoolColor !== 'all') {
    const colorLower = schoolColor.toLowerCase()
    data = data.filter((item) =>
      item.schoolColorTags.some((tag) => tag.toLowerCase() === colorLower),
    )
  }

  return data
}

export async function fetchFlowers(
  category?: FlowerCategory,
  schoolColor?: string,
): Promise<Flower[]> {
  try {
    const flowersRef = collection(db, 'flowers')
    const snapshot = await getDocs(flowersRef)

    if (!snapshot.empty) {
      const validDocs: Flower[] = []
      for (const docSnap of snapshot.docs) {
        if (!OFFICIAL_PRODUCT_IDS.has(docSnap.id)) continue
        const parsed = FlowerSchema.safeParse({
          ...docSnap.data(),
          id: docSnap.id,
        })
        if (parsed.success) {
          validDocs.push(parsed.data)
        }
      }

      if (validDocs.length > 0) {
        // Merge any missing official products from SEEDED_FLOWERS and replace legacy Unsplash stock photos
        const byId = new Map(validDocs.map((f) => [f.id, f]))
        const merged = SEEDED_FLOWERS.map((seed) => {
          const remote = byId.get(seed.id)
          if (!remote) return seed
          return applyCatalogDefaults(seed, remote)
        })
        return filterCatalogItems(merged, category, schoolColor)
      }
    }

    return filterCatalogItems(
      FlowersListSchema.parse(SEEDED_FLOWERS),
      category,
      schoolColor,
    )
  } catch (error) {
    const appError = normalizeError(
      error,
      'Unable to load flower bouquets at this time.',
    )
    logError(appError, { feature: 'flowers', action: 'fetchFlowers' })
    return filterCatalogItems(
      FlowersListSchema.parse(SEEDED_FLOWERS),
      category,
      schoolColor,
    )
  }
}

export async function fetchFlowerById(id: string): Promise<Flower | null> {
  try {
    if (OFFICIAL_PRODUCT_IDS.has(id)) {
      const flowerDoc = await getDoc(doc(db, 'flowers', id))
      if (flowerDoc.exists()) {
        const parsed = FlowerSchema.safeParse({
          ...flowerDoc.data(),
          id: flowerDoc.id,
        })
        if (parsed.success) {
          const seed = SEEDED_FLOWERS.find((f) => f.id === id)
          if (seed) return applyCatalogDefaults(seed, parsed.data)
        }
      }
    }

    const fallback = SEEDED_FLOWERS.find((f) => f.id === id)
    return fallback ? FlowerSchema.parse(fallback) : null
  } catch (error) {
    const appError = normalizeError(error, 'Unable to load bouquet details.')
    logError(appError, {
      feature: 'flowers',
      action: 'fetchFlowerById',
      metadata: { id },
    })
    const fallback = SEEDED_FLOWERS.find((f) => f.id === id)
    return fallback ? FlowerSchema.parse(fallback) : null
  }
}

export async function upsertFlowerProduct(flower: Flower): Promise<Flower> {
  const validated = FlowerSchema.parse(flower)
  await setDoc(doc(db, 'flowers', validated.id), validated, { merge: true })
  return validated
}

export async function syncOfficialMenuToFirestore(): Promise<Flower[]> {
  const batch = writeBatch(db)
  for (const product of SEEDED_FLOWERS) {
    batch.set(doc(db, 'flowers', product.id), product, { merge: true })
  }
  await batch.commit()

  return SEEDED_FLOWERS
}

export async function uploadFlowerPhoto(
  flowerId: string,
  file: File,
): Promise<string> {
  const safeExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const storageRef = ref(
    storage,
    `flowers/${flowerId}-${Date.now()}.${safeExt}`,
  )
  await uploadBytes(storageRef, file, { contentType: file.type })
  return getDownloadURL(storageRef)
}
