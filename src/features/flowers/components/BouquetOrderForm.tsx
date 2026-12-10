import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '@/features/cart/state/useCart'
import { designCartItem } from '@/features/cart/state/designCartItem'
import { MAX_ITEM_QUANTITY } from '@/features/cart/types/cart.types'
import { QrMessageRecorder } from '@/features/qr/components/QrMessageRecorder'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { Button } from '@/shared/ui/Button'
import { inputClass } from '@/shared/ui/Field'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import { formatKsh } from '@/shared/utils/currency'
import { formatFlowerRange } from '../api/flower-catalog'
import { getProductDesigns } from '../api/designs.api'
import { useCatalog } from '../state/useCatalog'
import type { Flower } from '../types/flower.types'
import { DesignGallery } from './DesignGallery'
import { usePricing } from '@/features/content/state/useSiteContent'

interface BouquetOrderFormProps {
  flower: Flower
  initialDesignId?: string
}

export function BouquetOrderForm({
  flower,
  initialDesignId,
}: BouquetOrderFormProps) {
  const { addItem, openQuickOrder } = useCart()
  const catalog = useCatalog()
  const { ranges } = usePricing()
  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialDesignId,
  )
  const [graduandTag, setGraduandTag] = useState('')
  const [cardMessage, setCardMessage] = useState('')
  const [qrMessageId, setQrMessageId] = useState<string>()
  const [quantity, setQuantity] = useState(1)
  const [ribbonColor, setRibbonColor] = useState('')
  const designs = getProductDesigns(catalog.designs, flower.id, ranges)
  const design = designs.find(({ id }) => id === selectedId)
  const candyVariant = catalog.products.find(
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
        {flower.description && (
          <p className="max-w-2xl text-neutral-600 dark:text-neutral-300">
            {flower.description}
          </p>
        )}
        {!flower.inStock && (
          <p
            role="status"
            className="max-w-2xl rounded-xl border border-amber-500 p-3 text-sm font-semibold"
          >
            This bouquet is sold out right now. Browse the others or check back
            soon.
          </p>
        )}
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
          candyProductId={flower.hasCandy ? flower.id : undefined}
          onSelect={setSelectedId}
          onRetry={catalog.retry}
          isLoading={catalog.isLoading}
          error={catalog.error}
        />
      </section>

      {design && flower.inStock && !catalog.error && (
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
              className={inputClass}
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
                  className={inputClass}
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
                    className={inputClass}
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
              <QuantityStepper
                value={quantity}
                max={MAX_ITEM_QUANTITY}
                onChange={setQuantity}
              />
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
