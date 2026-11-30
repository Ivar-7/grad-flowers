import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '@/features/cart/state/useCart'
import { designCartItem } from '@/features/cart/state/designCartItem'
import { QrMessageRecorder } from '@/features/qr/components/QrMessageRecorder'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { Button } from '@/shared/ui/Button'
import { formatKsh } from '@/shared/utils/currency'
import { formatFlowerRange, SEEDED_FLOWERS } from '../api/flower-catalog'
import { getProductDesigns } from '../api/designs.api'
import { useDesigns } from '../state/useDesigns'
import type { Flower } from '../types/flower.types'
import { DesignGallery } from './DesignGallery'

const fieldClass =
  'w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900'

export function BouquetOrderForm({ flower }: { flower: Flower }) {
  const { addItem, openQuickOrder } = useCart()
  const catalog = useDesigns()
  const [selectedId, setSelectedId] = useState<string>()
  const [graduandTag, setGraduandTag] = useState('')
  const [cardMessage, setCardMessage] = useState('')
  const [qrMessageId, setQrMessageId] = useState<string>()
  const [quantity, setQuantity] = useState(1)
  const [ribbonColor, setRibbonColor] = useState('')
  const designs = getProductDesigns(catalog.designs, flower.id)
  const design = designs.find(({ id }) => id === selectedId)
  const candyVariant = SEEDED_FLOWERS.find(
    ({ id }) => id === (flower.candyUpgradeTargetId ?? flower.candyBaseId),
  )
  const ribbon = SITE_CONFIG.ribbonSelectionEnabled
    ? ribbonColor || undefined
    : undefined

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
          {flower.name} · {formatFlowerRange(flower)}
        </h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-300">
          {flower.whatsInIt}.
        </p>
      </header>

      <section aria-labelledby="design-step" className="space-y-3">
        <h2 id="design-step" className="text-xl font-bold">
          1. Choose your design
        </h2>
        {candyVariant && (
          <Link
            className="inline-block text-sm font-semibold text-rose-700 underline underline-offset-4 dark:text-rose-400"
            to={`/flowers/${candyVariant.id}`}
          >
            {flower.candyUpgradePriceDiff
              ? `Add ${candyVariant.name} (+${formatKsh(flower.candyUpgradePriceDiff)})`
              : `Switch to ${candyVariant.name}`}
          </Link>
        )}
        <DesignGallery
          designs={designs}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onRetry={catalog.retry}
          isLoading={catalog.isLoading}
          error={catalog.error}
        />
      </section>

      {design && !catalog.error && (
        <>
          <section aria-labelledby="tag-step" className="max-w-2xl space-y-3">
            <h2 id="tag-step" className="text-xl font-bold">
              2. Add a graduation tag
            </h2>
            <label htmlFor="bouquet-tag" className="block text-sm font-medium">
              Graduate’s name or “Hongera!”
            </label>
            <input
              id="bouquet-tag"
              maxLength={80}
              value={graduandTag}
              onChange={(event) => setGraduandTag(event.target.value)}
              placeholder="Hongera!"
              className={fieldClass}
            />
          </section>

          <section
            aria-labelledby="personalise-step"
            className="max-w-2xl space-y-3"
          >
            <h2 id="personalise-step" className="text-xl font-bold">
              3. Personalise your bouquet{' '}
              <span className="text-sm font-normal"> (optional)</span>
            </h2>
            {flower.includesQrCard ? (
              <QrMessageRecorder
                bouquetName={flower.name}
                defaultRecipient={graduandTag}
                onSaved={(message) => setQrMessageId(message.id)}
              />
            ) : (
              <>
                <label
                  htmlFor="bouquet-note"
                  className="block text-sm font-medium"
                >
                  Short card note
                </label>
                <textarea
                  id="bouquet-note"
                  rows={3}
                  maxLength={250}
                  value={cardMessage}
                  onChange={(event) => setCardMessage(event.target.value)}
                  className={fieldClass}
                />
              </>
            )}
            {SITE_CONFIG.ribbonSelectionEnabled &&
              flower.ribbonColors.length > 0 && (
                <label className="block space-y-1 text-sm font-medium">
                  <span>Choose school ribbon colour</span>
                  <select
                    value={ribbonColor}
                    onChange={(event) => setRibbonColor(event.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Select a colour</option>
                    {flower.ribbonColors.map((color) => (
                      <option key={color}>{color}</option>
                    ))}
                  </select>
                </label>
              )}
          </section>

          <section aria-labelledby="quantity-step" className="space-y-3">
            <h2 id="quantity-step" className="text-xl font-bold">
              4. Quantity
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-neutral-300 dark:border-neutral-700">
                <Button
                  variant="ghost"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(quantity - 1)}
                >
                  −
                </Button>
                <output aria-live="polite">{quantity}</output>
                <Button
                  variant="ghost"
                  aria-label="Increase quantity"
                  disabled={quantity >= 100}
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </Button>
              </div>
              <Button
                onClick={() =>
                  openQuickOrder({
                    flowerId: flower.id,
                    designId: design.id,
                    quantity,
                    graduandTag: graduandTag.trim() || 'Hongera!',
                    cardMessage: cardMessage.trim() || undefined,
                    qrMessageId,
                    schoolColor: ribbon,
                  })
                }
              >
                Buy Now in 60s
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  addItem({
                    ...designCartItem(flower, design, quantity),
                    graduandTag: graduandTag.trim() || 'Hongera!',
                    cardMessage: cardMessage.trim() || undefined,
                    qrMessageId,
                    ribbonColor: ribbon,
                  })
                }
              >
                Add to Basket · {formatKsh(design.price * quantity)}
              </Button>
            </div>
          </section>
        </>
      )}

      <p className="border-t border-neutral-200 pt-5 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        Our bouquets are hand-tied with fresh flowers grown by Kenyan farmers.
      </p>
    </div>
  )
}
