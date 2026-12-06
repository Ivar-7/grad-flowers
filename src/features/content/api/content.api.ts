import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import {
  EDIT_SCHEMAS,
  SECTION_SCHEMAS,
  type SectionData,
  type SectionId,
} from '../types/content.schema'

/** Streams every saved section. Sections nobody has edited are simply absent. */
export function watchSiteContent(
  onChange: (sections: ReadonlyMap<string, unknown>) => void,
  onError: (error: Error) => void,
): () => void {
  return onSnapshot(
    collection(db, 'siteContent'),
    (snapshot) =>
      onChange(new Map(snapshot.docs.map((entry) => [entry.id, entry.data()]))),
    onError,
  )
}

/** Validates and saves a section. Admin only (enforced by Firestore rules). */
export async function saveSiteSection<K extends SectionId>(
  id: K,
  data: unknown,
): Promise<SectionData<K>> {
  const saved = (EDIT_SCHEMAS[id] ?? SECTION_SCHEMAS[id]).parse(data) as Record<
    string,
    unknown
  >
  await setDoc(doc(db, 'siteContent', id), saved)
  return SECTION_SCHEMAS[id].parse(saved) as SectionData<K>
}

/** Removes the saved copy so the section falls back to its defaults. */
export function resetSiteSection(id: SectionId): Promise<void> {
  return deleteDoc(doc(db, 'siteContent', id))
}
