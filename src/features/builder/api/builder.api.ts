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
import {
  BouquetOptionSchema,
  type BouquetOption,
} from '../types/builder.schema'

const COLLECTION = 'bouquetOptions'
const CONTEXT = { feature: 'builder', action: 'readBouquetOption' }

function sortOptions(options: BouquetOption[]): BouquetOption[] {
  return options.sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name),
  )
}

/** Streams the wraps and extras a buyer can add to a custom bouquet. */
export const watchBouquetOptions: LiveSubscribe<BouquetOption> = (
  onChange,
  onError,
) =>
  onSnapshot(
    query(collection(db, COLLECTION), where('active', '==', true)),
    (snapshot) =>
      onChange(
        sortOptions(parseDocs(BouquetOptionSchema, snapshot.docs, CONTEXT)),
      ),
    onError,
  )

/** Streams every option, including hidden ones, for the admin. */
export const watchAllBouquetOptions: LiveSubscribe<BouquetOption> = (
  onChange,
  onError,
) =>
  onSnapshot(
    collection(db, COLLECTION),
    (snapshot) =>
      onChange(
        sortOptions(parseDocs(BouquetOptionSchema, snapshot.docs, CONTEXT)),
      ),
    onError,
  )

/** Validates and saves an option. Admin only (enforced by Firestore rules). */
export async function saveBouquetOption(value: unknown): Promise<void> {
  const { id, ...data } = BouquetOptionSchema.parse(value)
  await setDoc(doc(db, COLLECTION, id), data)
}

export function deleteBouquetOption(id: string): Promise<void> {
  return deleteDoc(doc(db, COLLECTION, id))
}
