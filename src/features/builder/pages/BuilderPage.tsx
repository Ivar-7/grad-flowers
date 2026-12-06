import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ShoppingBasket } from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import { MAX_ITEM_QUANTITY } from '@/features/cart/types/cart.types'
import {
  usePricing,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import { CUSTOM_PRODUCT_ID } from '@/features/flowers/api/flower-catalog'
import { useFlowerTypes } from '@/features/guide/state/useFlowerTypes'
import { QrMessageRecorder } from '@/features/qr/components/QrMessageRecorder'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { ErrorState } from '@/shared/errors/ErrorState'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { Field, inputClass, TextField } from '@/shared/ui/Field'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { BouquetPreview } from '../components/BouquetPreview'
import { OptionPicker } from '../components/OptionPicker'
import { PriceSummary } from '../components/PriceSummary'
import { StemPicker } from '../components/StemPicker'
import {
  applyStemTarget,
  describeSelection,
  priceSelection,
  selectionProblems,
  setLineQuantity,
  toggleId,
  type StemLine,
} from '../state/builderPricing'
import { useBouquetOptions } from '../state/useBouquetOptions'
import { useNavPageTitle } from '@/features/content/state/usePageTitle'

function StepHeading({ number, title }: { number: number; title: string }) {
  return (
    <h2 className="mb-3 text-xl font-bold">
      {number}. {title}
    </h2>
  )
}

export function BuilderPage() {
  useNavPageTitle('build')
  const copy = useSiteContent('builder')
  const promo = useSiteContent('builderPromo')
  const { custom: rules } = usePricing()
  const { addItem, closeDrawer } = useCart()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const flowers = useFlowerTypes()
  const options = useBouquetOptions()

  const [lines, setLines] = useState<StemLine[]>(() => {
    const id = searchParams.get('add')
    return id ? [{ id, quantity: rules.minStems, colour: '' }] : []
  })
  const [wrapId, setWrapId] = useState<string | null>(null)
  const [extraIds, setExtraIds] = useState<string[]>([])
  const [graduandTag, setGraduandTag] = useState('')
  const [ribbonName, setRibbonName] = useState('')
  const [cardMessage, setCardMessage] = useState('')
  const [qrMessageId, setQrMessageId] = useState<string>()
  const [quantity, setQuantity] = useState(1)

  const typeById = useMemo(
    () => new Map(flowers.items.map((type) => [type.id, type])),
    [flowers.items],
  )
  const optionById = useMemo(
    () => new Map(options.items.map((option) => [option.id, option])),
    [options.items],
  )
  const wraps = options.items.filter((option) => option.kind === 'wrap')
  const extras = options.items.filter((option) => option.kind === 'extra')

  const breakdown = priceSelection(
    { lines, wrapId, extraIds },
    typeById,
    optionById,
    rules,
  )
  const problems = selectionProblems(breakdown, rules)
  const unlocksQr = breakdown.extras.some((option) => option.unlocksQr)
  const ribbon = SITE_CONFIG.ribbonSelectionEnabled
    ? copy.ribbonColours.find((colour) => colour.name === ribbonName)
    : undefined

  if (flowers.isLoading || options.isLoading)
    return <LoadingState message="Opening the bouquet builder..." />
  const loadError = flowers.error ?? options.error
  if (loadError)
    return (
      <ErrorState
        error={loadError}
        title="Could not load the bouquet builder"
        onRetry={() => {
          flowers.retry()
          options.retry()
        }}
        actionLabel="Try again"
      />
    )

  const firstAvailable = flowers.items.find((type) => type.inStock)
  const firstImage = breakdown.lines.find(({ type }) => type.imageUrl)?.type

  const addToBasket = (thenCheckout: boolean) => {
    if (problems.length > 0) return
    addItem({
      flowerId: CUSTOM_PRODUCT_ID,
      custom: {
        stems: breakdown.lines.map(({ line }) => ({
          id: line.id,
          quantity: line.quantity,
          ...(line.colour ? { colour: line.colour } : {}),
        })),
        wrapId: breakdown.wrap?.id ?? null,
        extraIds: breakdown.extras.map((option) => option.id),
      },
      name: 'Custom bouquet',
      whatsInIt: describeSelection(breakdown),
      imageUrl: firstImage?.imageUrl || promo.image.url,
      imageAlt: firstImage?.imageAlt || promo.image.alt,
      category: 'custom',
      unitPrice: breakdown.unitPrice,
      quantity,
      graduandTag: graduandTag.trim() || 'Hongera!',
      cardMessage: cardMessage.trim() || undefined,
      qrMessageId,
      ribbonColor: ribbon?.name,
    })
    if (thenCheckout) {
      closeDrawer()
      navigate('/checkout')
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        descriptionClassName="max-w-2xl"
        className="mb-10"
      />

      {flowers.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
          The builder is being stocked. Check back soon, or{' '}
          <Link to="/flowers" className="font-semibold underline">
            order one of our ready-made bouquets
          </Link>
          .
        </p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            <section aria-labelledby="builder-flowers">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="builder-flowers" className="text-xl font-bold">
                  1. Choose your flowers
                </h2>
                {copy.presets.length > 0 && (
                  <div
                    role="group"
                    aria-label="Quick sizes"
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                      Quick size
                    </span>
                    {copy.presets.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setLines((current) =>
                            applyStemTarget(
                              current,
                              preset.stems,
                              firstAvailable?.id,
                              rules,
                            ),
                          )
                        }
                        className="cursor-pointer rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700 transition-colors hover:border-rose-600 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-rose-400 dark:hover:text-rose-400"
                      >
                        {preset.name} · {preset.stems} stems
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p
                role="status"
                className="mb-3 text-sm text-neutral-600 dark:text-neutral-400"
              >
                {breakdown.stemCount} of {rules.maxStems} stems · at least{' '}
                {rules.minStems} needed
              </p>
              <StemPicker
                types={flowers.items}
                lines={lines}
                rules={rules}
                stemCount={breakdown.stemCount}
                onQuantityChange={(id, next) =>
                  setLines((current) =>
                    setLineQuantity(current, id, next, rules),
                  )
                }
                onColourChange={(id, colour) =>
                  setLines((current) =>
                    current.map((line) =>
                      line.id === id ? { ...line, colour } : line,
                    ),
                  )
                }
              />
            </section>

            {wraps.length > 0 && (
              <section aria-labelledby="builder-wrap">
                <StepHeading number={2} title="Pick a wrap" />
                <span id="builder-wrap" className="sr-only">
                  Wrap
                </span>
                <OptionPicker
                  label="Wrap"
                  options={wraps}
                  selectedIds={wrapId ? [wrapId] : []}
                  noneLabel="No wrap"
                  onToggle={(id) =>
                    setWrapId((current) => (current === id ? null : id))
                  }
                />
              </section>
            )}

            {extras.length > 0 && (
              <section aria-labelledby="builder-extras">
                <StepHeading number={3} title="Add something extra" />
                <span id="builder-extras" className="sr-only">
                  Extras
                </span>
                <OptionPicker
                  label="Extras"
                  options={extras}
                  selectedIds={extraIds}
                  onToggle={(id) =>
                    setExtraIds((current) => toggleId(current, id))
                  }
                />
              </section>
            )}

            <section
              aria-labelledby="builder-personal"
              className="max-w-2xl space-y-4"
            >
              <h2 id="builder-personal" className="text-xl font-bold">
                4. Make it personal{' '}
                <span className="text-sm font-normal">(optional)</span>
              </h2>
              <TextField
                id="builder-tag"
                label="Graduate’s name or “Hongera!”"
                value={graduandTag}
                onChange={(event) => setGraduandTag(event.target.value)}
                maxLength={80}
                placeholder="Hongera!"
              />
              {SITE_CONFIG.ribbonSelectionEnabled &&
                copy.ribbonColours.length > 0 && (
                  <Field label="School ribbon colour" htmlFor="builder-ribbon">
                    <select
                      id="builder-ribbon"
                      value={ribbonName}
                      onChange={(event) => setRibbonName(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">No ribbon preference</option>
                      {copy.ribbonColours.map((colour) => (
                        <option key={colour.name} value={colour.name}>
                          {colour.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
              <Field label="Card message" htmlFor="builder-note">
                <textarea
                  id="builder-note"
                  rows={3}
                  maxLength={250}
                  value={cardMessage}
                  onChange={(event) => setCardMessage(event.target.value)}
                  className={inputClass}
                />
              </Field>
              {unlocksQr && (
                <QrMessageRecorder
                  bouquetName="Custom bouquet"
                  defaultRecipient={graduandTag}
                  onSaved={(message) => setQrMessageId(message.id)}
                />
              )}
            </section>
          </div>

          <aside
            aria-label="Your bouquet"
            className="space-y-5 lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
          >
            <BouquetPreview breakdown={breakdown} ribbon={ribbon} />
            <PriceSummary breakdown={breakdown} quantity={quantity} />

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">Quantity</span>
              <QuantityStepper
                value={quantity}
                max={MAX_ITEM_QUANTITY}
                onChange={setQuantity}
              />
            </div>

            {problems.length > 0 && breakdown.stemCount > 0 && (
              <ErrorAlert message={problems[0]!} />
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                disabled={problems.length > 0}
                onClick={() => addToBasket(true)}
                rightIcon={
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                }
                className="flex-1"
              >
                Order this bouquet
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled={problems.length > 0}
                onClick={() => addToBasket(false)}
                leftIcon={
                  <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                }
                className="flex-1"
              >
                Add to basket
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
