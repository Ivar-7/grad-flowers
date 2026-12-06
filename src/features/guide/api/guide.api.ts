import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import { parseDocs } from '@/shared/firebase/parse-docs'
import type { LiveSubscribe } from '@/shared/hooks/useLiveList'
import { FlowerTypeSchema, type FlowerType } from '../types/guide.schema'

const COLLECTION = 'flowerTypes'
const CONTEXT = { feature: 'guide', action: 'readFlowerType' }

function sortFlowerTypes(types: FlowerType[]): FlowerType[] {
  return types.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

/** Streams the flowers shown in the guide and the bouquet builder. */
export const watchFlowerTypes: LiveSubscribe<FlowerType> = (
  onChange,
  onError,
) =>
  onSnapshot(
    query(collection(db, COLLECTION), where('active', '==', true)),
    (snapshot) =>
      onChange(
        sortFlowerTypes(parseDocs(FlowerTypeSchema, snapshot.docs, CONTEXT)),
      ),
    onError,
  )

/** Streams every flower, including hidden ones, for the admin. */
export const watchAllFlowerTypes: LiveSubscribe<FlowerType> = (
  onChange,
  onError,
) =>
  onSnapshot(
    collection(db, COLLECTION),
    (snapshot) =>
      onChange(
        sortFlowerTypes(parseDocs(FlowerTypeSchema, snapshot.docs, CONTEXT)),
      ),
    onError,
  )

/** Validates and saves a flower. Admin only (enforced by Firestore rules). */
export async function saveFlowerType(value: unknown): Promise<void> {
  const { id, ...data } = FlowerTypeSchema.parse(value)
  await setDoc(doc(db, COLLECTION, id), data)
}

export function deleteFlowerType(id: string): Promise<void> {
  return deleteDoc(doc(db, COLLECTION, id))
}
