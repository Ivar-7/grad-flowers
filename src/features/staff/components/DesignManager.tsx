import { useState, type FormEvent } from 'react'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { logError, normalizeError } from '@/shared/errors'
import { storage } from '@/shared/firebase/firebase'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { formatKsh } from '@/shared/utils/currency'
import { saveDesign } from '@/features/flowers/api/designs.api'
import {
  formatFlowerRange,
  SEEDED_FLOWERS,
} from '@/features/flowers/api/flower-catalog'
import { useDesigns } from '@/features/flowers/state/useDesigns'
import { DesignSchema } from '@/features/flowers/types/design.schema'
import type { BouquetDesign } from '@/features/flowers/types/design.types'

const fieldClass =
  'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900'
const emptyDesign = {
  category: 'single',
  nickname: '',
  price: '',
  imageAlt: '',
  active: false,
}
const photoTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export function DesignManager() {
  const catalog = useDesigns(true)
  const [current, setCurrent] = useState<BouquetDesign>()
  const [draft, setDraft] = useState(emptyDesign)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [fileKey, setFileKey] = useState(0)
  const flower = SEEDED_FLOWERS.find(({ id }) => id === draft.category)

  function editDesign(design?: BouquetDesign) {
    setCurrent(design)
    setDraft(design ? { ...design, price: String(design.price) } : emptyDesign)
    setMessage('')
    setError('')
    setFileKey((value) => value + 1)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const photo = data.get('design-photo')
    const hasPhoto = photo instanceof File && photo.size > 0
    const id = current?.id ?? crypto.randomUUID()
    setError('')
    setMessage('')
    try {
      const design = DesignSchema.parse({
        ...draft,
        id,
        price: Number(draft.price),
        imageUrl: hasPhoto ? '/images/pending' : current?.imageUrl,
      })
      if (
        hasPhoto &&
        (!photoTypes.includes(photo.type) || photo.size >= 10 * 1024 * 1024)
      ) {
        setError('Choose a JPEG, PNG, WebP or AVIF photo under 10 MB.')
        return
      }
      setIsSaving(true)
      if (hasPhoto) {
        const photoRef = ref(storage, `designs/${id}-${crypto.randomUUID()}`)
        await uploadBytes(photoRef, photo, { contentType: photo.type })
        design.imageUrl = await getDownloadURL(photoRef)
      }
      await saveDesign(design)
      editDesign(design)
      setMessage('Bouquet design saved.')
    } catch (cause) {
      const failure = normalizeError(
        cause,
        'Could not save the bouquet design. Please try again.',
      )
      logError(failure, { feature: 'staff', action: 'saveDesign' })
      setError(failure.userMessage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">Bouquet designs</h3>
        <Button
          variant="outline"
          disabled={isSaving}
          onClick={() => editDesign()}
        >
          New design
        </Button>
      </div>
      {catalog.isLoading && (
        <p role="status" className="text-sm">
          Loading designs…
        </p>
      )}
      {catalog.error && (
        <div role="alert" className="space-y-2 text-sm">
          <p>{catalog.error.userMessage}</p>
          <Button variant="outline" onClick={catalog.retry}>
            Try again
          </Button>
        </div>
      )}
      {catalog.designs.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.designs.map((design) => (
            <li key={design.id}>
              <button
                type="button"
                aria-pressed={current?.id === design.id}
                onClick={() => editDesign(design)}
                disabled={isSaving}
                className="flex w-full items-center gap-3 rounded-xl border border-neutral-200 p-2 text-left hover:border-rose-500 aria-pressed:border-rose-500 dark:border-neutral-700"
              >
                <img
                  src={design.imageUrl}
                  alt={design.imageAlt}
                  loading="lazy"
                  className="size-12 rounded-lg object-cover"
                />
                <span className="text-sm">
                  <strong className="block">{design.nickname}</strong>
                  {formatKsh(design.price)} ·{' '}
                  {design.active ? 'Published' : 'Inactive'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={handleSave}
        className="space-y-4 border-t border-neutral-200 pt-4 dark:border-neutral-800"
      >
        <h4 className="font-semibold">
          {current ? 'Edit design' : 'Add a design'}
        </h4>
        <fieldset disabled={isSaving} className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Category</span>
            <select
              className={fieldClass}
              value={draft.category}
              onChange={(event) =>
                setDraft({ ...draft, category: event.target.value })
              }
            >
              {SEEDED_FLOWERS.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span>Nickname</span>
            <input
              required
              maxLength={80}
              value={draft.nickname}
              onChange={(event) =>
                setDraft({ ...draft, nickname: event.target.value })
              }
              className={fieldClass}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Price {flower && `(${formatFlowerRange(flower)})`}</span>
            <input
              type="number"
              required
              min={flower?.price}
              max={flower?.maxPrice}
              step={1}
              value={draft.price}
              onChange={(event) =>
                setDraft({ ...draft, price: event.target.value })
              }
              className={fieldClass}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Photo description</span>
            <input
              required
              maxLength={160}
              value={draft.imageAlt}
              onChange={(event) =>
                setDraft({ ...draft, imageAlt: event.target.value })
              }
              className={fieldClass}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>{current ? 'Replace photo (optional)' : 'Design photo'}</span>
            <input
              key={fileKey}
              type="file"
              name="design-photo"
              required={!current}
              accept={photoTypes.join(',')}
              className={fieldClass}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(event) =>
                setDraft({ ...draft, active: event.target.checked })
              }
            />
            <span>Publish this design</span>
          </label>
        </fieldset>
        {message && (
          <p
            role="status"
            className="text-sm text-emerald-700 dark:text-emerald-400"
          >
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" isLoading={isSaving}>
          Save design
        </Button>
      </form>
    </Card>
  )
}
