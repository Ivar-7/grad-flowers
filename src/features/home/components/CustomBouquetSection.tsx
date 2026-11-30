import type { FormEvent } from 'react'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { Button } from '@/shared/ui/Button'

const fieldClass =
  'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900'

export function CustomBouquetSection() {
  function openQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const size = String(fields.get('size') ?? '')
    const details = String(fields.get('details') ?? '').trim()
    const message = [
      'Hi Azuri Flowers, I’d like a quote for a custom graduation bouquet.',
      `Size: ${size}`,
      `My bouquet ideas: ${details}`,
    ].join('\n')
    window.open(
      SITE_CONFIG.buildWhatsAppUrl(message),
      '_blank',
      'noopener,noreferrer',
    )
  }

  return (
    <section
      id="custom-bouquet"
      className="scroll-mt-20 bg-orange-50 py-12 sm:py-16 dark:bg-neutral-900"
    >
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Customize your bouquet
          </h2>
          <p className="max-w-md text-neutral-600 dark:text-neutral-300">
            Tell us which flowers, colours, wrap or extras you’d like. We’ll
            confirm availability and price on WhatsApp.
          </p>
        </div>
        <form onSubmit={openQuote} className="space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>Bouquet size</span>
            <select name="size" className={fieldClass} required defaultValue="">
              <option value="" disabled>
                Choose a size
              </option>
              <option>Mini</option>
              <option>Classic</option>
              <option>Premium</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>What would you like in your bouquet?</span>
            <textarea
              name="details"
              rows={3}
              required
              minLength={3}
              maxLength={750}
              className={fieldClass}
            />
          </label>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Have an inspiration photo? Attach it in the WhatsApp chat.
          </p>
          <Button type="submit">Request a quote on WhatsApp</Button>
        </form>
      </div>
    </section>
  )
}
