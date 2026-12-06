import { useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { Field, inputClass } from '@/shared/ui/Field'
import { uploadSiteImage } from '../../api/admin.api'

interface ImageFieldProps {
  label: string
  folder: string
  url: string
  alt: string
  optional?: boolean
  onChange: (next: { url: string; alt: string }) => void
}

/** Upload (or paste a link to) a photo and describe it for people who cannot see it. */
export function ImageField({
  label,
  folder,
  url,
  alt,
  optional,
  onChange,
}: ImageFieldProps) {
  const inputId = useId()
  const fileInput = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setErrorMessage(null)
    setIsUploading(true)
    try {
      onChange({ url: await uploadSiteImage(folder, file), alt })
    } catch (cause) {
      const error = normalizeError(cause, 'The photo could not be uploaded.')
      logError(error, { feature: 'admin', action: 'uploadSiteImage' })
      setErrorMessage(
        cause instanceof Error && !('code' in cause)
          ? cause.message
          : error.userMessage,
      )
    } finally {
      setIsUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <fieldset className="space-y-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <legend className="px-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
        {label}
        {optional ? ' (optional)' : ''}
      </legend>

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
          {url ? (
            <img
              src={url}
              alt={alt || 'Selected photo'}
              className="size-full object-cover"
            />
          ) : (
            <ImagePlus className="size-8 text-neutral-400" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInput}
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 focus-within:ring-2 focus-within:ring-rose-500 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="size-4" aria-hidden="true" />
              )}
              {isUploading
                ? 'Uploading…'
                : url
                  ? 'Replace photo'
                  : 'Upload photo'}
            </label>
            {url && (
              <button
                type="button"
                onClick={() => onChange({ url: '', alt })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-neutral-600 hover:text-red-600 dark:text-neutral-400"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>

          <Field label="Or paste an image link (https)">
            <input
              type="url"
              value={url}
              onChange={(event) => onChange({ url: event.target.value, alt })}
              placeholder="https://…"
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <Field label="Describe the photo (for screen readers)">
        <input
          type="text"
          value={alt}
          maxLength={160}
          onChange={(event) => onChange({ url, alt: event.target.value })}
          placeholder="e.g. Pink roses in black and gold wrap"
          className={inputClass}
        />
      </Field>

      {errorMessage && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {errorMessage}
        </p>
      )}
    </fieldset>
  )
}
