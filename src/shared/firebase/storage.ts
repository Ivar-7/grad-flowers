import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { storage } from './firebase'

/** Uploads a file to Cloud Storage and resolves with its download URL. */
export async function uploadFile(
  path: string,
  file: Blob,
  contentType = file.type,
): Promise<string> {
  const fileRef = ref(storage, path)
  await uploadBytes(fileRef, file, { contentType })
  return getDownloadURL(fileRef)
}
