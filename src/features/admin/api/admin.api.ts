import { uploadFile } from '@/shared/firebase/storage'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_SOURCE_BYTES = 25 * 1024 * 1024
const MAX_EDGE_PX = 1600
const WEBP_QUALITY = 0.85

/** Shrinks a photo to a web-friendly size so phone pictures do not slow the site down. */
async function resizeImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(
      1,
      MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas
      .getContext('2d')
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY),
    )
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

function safeName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'photo'
  )
}

/** Uploads a photo to `site/{folder}` and resolves with its public URL. Admin only (Storage rules). */
export async function uploadSiteImage(
  folder: string,
  file: File,
): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type))
    throw new Error('Choose a JPEG, PNG, WebP or AVIF photo.')
  if (file.size > MAX_SOURCE_BYTES)
    throw new Error('That photo is too large. Choose one under 25 MB.')

  const blob = await resizeImage(file)
  const extension =
    blob.type === 'image/webp' ? 'webp' : file.type.split('/')[1]
  return uploadFile(
    `site/${folder}/${Date.now()}-${safeName(file.name)}.${extension}`,
    blob,
    blob.type,
  )
}
