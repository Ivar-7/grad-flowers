import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  X,
  Zap,
  Candy,
  QrCode,
  MapPin,
  Smartphone,
  User,
  Mail,
  Check,
  CheckCircle2,
  Calendar,
  GraduationCap,
  Truck,
  Sparkles,
  Plus,
} from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import { useReferral } from '@/shared/referral/useReferral'
import { ReferralCodeBox } from '@/shared/referral/ReferralCodeBox'
import {
  formatFlowerRange,
  getFlowerImageAlt,
} from '@/features/flowers/api/flower-catalog'
import { getProductDesigns } from '@/features/flowers/api/designs.api'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { DesignGallery } from '@/features/flowers/components/DesignGallery'
import { BouquetPhoto } from '@/features/flowers/components/BouquetPhoto'
import {
  designCartItem,
  smallerBouquetSuggestions,
} from '@/features/cart/state/designCartItem'
import {
  MAX_ITEM_QUANTITY,
  type QuickOrderOptions,
} from '@/features/cart/types/cart.types'
import {
  useCurrentGraduations,
  useUpcomingGraduations,
} from '@/features/home/state/useUpcomingGraduations'
import { QrMessageRecorder } from '@/features/qr/components/QrMessageRecorder'
import { SITE_CONFIG } from '@/shared/config/site.config'
import {
  CEREMONY_TIME_SLOTS,
  CEREMONY_TIME_SLOT_IDS,
  getDeliveryFee,
  type CeremonyTimeSlot,
  type FulfillmentType,
} from '../types/checkout.types'
import { DeliveryDetailsSchema } from '../types/checkout.schema'
import { useOrderPayment } from '../state/useOrderPayment'
import { PaymentAwaitingBanner, PendingOrderLink } from './PaymentFeedback'
import { Button } from '@/shared/ui/Button'
import { Badge } from '@/shared/ui/Badge'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { Field, TextField, inputClass } from '@/shared/ui/Field'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import { ToggleSwitch } from '@/shared/ui/ToggleSwitch'
import { choiceCardClass } from '@/shared/ui/choiceCard'
import { cn } from '@/shared/utils/cn'
import { formatKsh } from '@/shared/utils/currency'
import {
  formatCeremonyDate,
  getTodayDate,
  getTomorrowDate,
} from '@/shared/utils/date'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { useBrand, usePricing } from '@/features/content/state/useSiteContent'
import { useDialog } from '@/shared/hooks/useDialog'

const stepHeadingClass =
  'block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300'

export function QuickOrderModal() {
  const { quickOrder, closeQuickOrder } = useCart()

  return (
    <AnimatePresence>
      {quickOrder.isOpen && (
        <QuickOrderModalDialog
          initialOptions={quickOrder}
          onClose={closeQuickOrder}
        />
      )}
    </AnimatePresence>
  )
}

interface QuickOrderModalDialogProps {
  initialOptions: QuickOrderOptions
  onClose: () => void
}

function QuickOrderModalDialog({
  initialOptions,
  onClose: closeQuickOrder,
}: QuickOrderModalDialogProps) {
  const { referrer } = useReferral()
  const navigate = useNavigate()
  const panelRef = useRef<HTMLDivElement>(null)
  useDialog(true, closeQuickOrder, panelRef)
  const openOrder = (orderId: string) => {
    closeQuickOrder()
    navigate(`/order-success/${orderId}`)
  }
  const payment = useOrderPayment(openOrder)

  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialOptions.flowerId || 'classic',
  )
  const [extraBouquetIds, setExtraBouquetIds] = useState<string[]>([])
  const [quantity, setQuantity] = useState(initialOptions.quantity ?? 1)
  const [selectedDesignId, setSelectedDesignId] = useState(
    initialOptions.designId,
  )
  const [cardMessage, setCardMessage] = useState(
    initialOptions.cardMessage ?? '',
  )
  const catalog = useCatalog()
  const stations = useUpcomingGraduations()
  const currentGraduations = useCurrentGraduations()
  const pricing = usePricing()
  const brand = useBrand()
  const [selectedRibbon, setSelectedRibbon] = useState<string>(
    initialOptions.schoolColor ?? '',
  )
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>('event-pickup')
  const [stationId, setStationId] = useState(
    () =>
      stations.find((station) => station.campus === initialOptions.venue)?.id ??
      '',
  )
  const [deliveryArea, setDeliveryArea] = useState<string>('')
  const [deliveryAddress, setDeliveryAddress] = useState<string>('')
  const [timeSlot, setTimeSlot] = useState<CeremonyTimeSlot>('morning-ceremony')
  const [deliveryDate, setDeliveryDate] = useState<string>(
    initialOptions.date || getTomorrowDate(),
  )
  const [recipientName, setRecipientName] = useState<string>('')
  const [graduandName, setGraduandName] = useState(
    initialOptions.graduandTag === 'Hongera!'
      ? ''
      : (initialOptions.graduandTag ?? ''),
  )
  const [recipientEmail, setRecipientEmail] = useState<string>('')
  const [mpesaPhone, setMpesaPhone] = useState<string>('')
  const [showQrRecorder, setShowQrRecorder] = useState<boolean>(false)
  const [qrMessageId, setQrMessageId] = useState(initialOptions.qrMessageId)
  const [formError, setFormError] = useState<string | null>(null)

  const products = catalog.products
  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ??
    products.find((product) => product.id === 'classic') ??
    products[0]!
  const designs = getProductDesigns(
    catalog.designs,
    selectedProduct.id,
    pricing.ranges,
  )
  const selectedDesign =
    designs.find((design) => design.id === selectedDesignId) ?? designs[0]

  const smallerSuggestions = smallerBouquetSuggestions(
    products,
    catalog.designs,
    [selectedProduct.id],
    pricing.ranges,
  ).map((item) => ({
    ...item,
    id: `${item.flowerId}-${item.designId}`,
    totalPrice: item.unitPrice,
  }))
  const extraProducts = smallerSuggestions.filter((suggestion) =>
    extraBouquetIds.includes(suggestion.id),
  )

  const candyUpgradeTarget = selectedProduct.candyUpgradeTargetId
    ? products.find((f) => f.id === selectedProduct.candyUpgradeTargetId)
    : null
  const candyBaseProduct = selectedProduct.candyBaseId
    ? products.find((f) => f.id === selectedProduct.candyBaseId)
    : null

  const activeStation =
    stations.find((station) => station.id === stationId) ?? stations[0]
  const isDelivery = fulfillmentType === 'address-delivery' || !activeStation
  const deliveryFee = getDeliveryFee(
    isDelivery ? 'address-delivery' : 'event-pickup',
    pricing.deliveryFeeKsh,
  )
  const extrasTotal = extraProducts.reduce(
    (sum, product) => sum + product.unitPrice,
    0,
  )
  const subtotalAmount = (selectedDesign?.price ?? 0) * quantity + extrasTotal
  const totalAmount = subtotalAmount + deliveryFee

  const combinedError = formError ?? payment.errorMessage
  const pendingOrderId = payment.pendingOrder?.id

  const handleToggleCandy = () => {
    const next = candyUpgradeTarget ?? candyBaseProduct
    if (next) setSelectedProductId(next.id)
  }

  const handleToggleExtra = (id: string) => {
    payment.discardPendingOrder()
    setExtraBouquetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (payment.isBusy) return
    if (
      !selectedDesign ||
      !selectedProduct.inStock ||
      catalog.error ||
      catalog.isLoading
    ) {
      setFormError('Choose a bouquet design to continue.')
      return
    }
    if (
      !isDelivery &&
      !currentGraduations().some((station) => station.id === activeStation.id)
    ) {
      setFormError(
        'This ceremony has ended. Choose an upcoming ceremony or address delivery.',
      )
      return
    }

    const parsed = DeliveryDetailsSchema.safeParse({
      fulfillmentType: isDelivery ? 'address-delivery' : 'event-pickup',
      recipientName,
      graduandName: graduandName.trim() || undefined,
      recipientEmail: recipientEmail.trim().toLowerCase(),
      recipientPhone: mpesaPhone,
      campusOrVenue: isDelivery ? deliveryArea : activeStation.campus,
      venueAddress: isDelivery ? deliveryAddress : activeStation.stationName,
      deliveryDate: isDelivery
        ? deliveryDate
        : activeStation.nextGraduationDate,
      ceremonyTimeSlot: timeSlot,
    })
    if (!parsed.success) {
      setFormError(normalizeError(parsed.error).userMessage)
      return
    }
    const delivery = parsed.data

    const mainItem = {
      ...designCartItem(selectedProduct, selectedDesign, quantity),
      id: 'main',
      totalPrice: selectedDesign.price * quantity,
      graduandTag: graduandName.trim() || 'Hongera!',
      cardMessage: selectedProduct.includesQrCard
        ? undefined
        : cardMessage.trim() || undefined,
      qrMessageId: selectedProduct.includesQrCard ? qrMessageId : undefined,
      ribbonColor: SITE_CONFIG.ribbonSelectionEnabled
        ? selectedRibbon || undefined
        : undefined,
    }

    await payment.submit({
      draft: {
        userEmail: delivery.recipientEmail,
        qrMessageId: mainItem.qrMessageId,
        items: [mainItem, ...extraProducts],
        summary: { subtotal: subtotalAmount, deliveryFee, total: totalAmount },
        delivery,
      },
      phoneNumber: delivery.recipientPhone,
      describe: (orderId) =>
        `${brand.name} ${selectedProduct.name} (${orderId})`,
      failureMessage: 'Could not save your order. Please try again.',
      action: 'quickOrder',
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeQuickOrder}
        className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-order-title"
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-2xl outline-none max-h-screen overflow-y-auto rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="quick-order-title"
                  className="text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white"
                >
                  Order in 60 Seconds
                </h2>
                <Badge variant="success" className="text-xs">
                  No Account Needed
                </Badge>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Pick bouquet • Event pickup or delivery • Pay with M-Pesa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeQuickOrder}
            aria-label="Close 60-second order modal"
            className="rounded-xl p-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {combinedError && (
            <ErrorAlert
              message={combinedError}
              action={
                pendingOrderId && (
                  <PendingOrderLink
                    label="View Order Pass"
                    onOpen={() => openOrder(pendingOrderId)}
                  />
                )
              }
            />
          )}

          {/* Step 1: Pick Bouquet */}
          <div>
            <span className={cn(stepHeadingClass, 'mb-2.5')}>
              1. Pick Your Bouquet
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {products.map((prod) => {
                const isSelected = prod.id === selectedProduct.id
                return (
                  <button
                    key={prod.id}
                    type="button"
                    disabled={!prod.inStock}
                    onClick={() => {
                      payment.discardPendingOrder()
                      setSelectedProductId(prod.id)
                      setSelectedDesignId(undefined)
                      setExtraBouquetIds((prev) =>
                        prev.filter((id) => !id.startsWith(`${prod.id}-`)),
                      )
                    }}
                    className={choiceCardClass(
                      isSelected,
                      cn(
                        'flex flex-col overflow-hidden',
                        !prod.inStock && 'cursor-not-allowed opacity-50',
                      ),
                    )}
                  >
                    <BouquetPhoto
                      src={prod.imageUrl}
                      alt={getFlowerImageAlt(prod)}
                      candy={prod.hasCandy}
                      className="h-20 w-full"
                    />
                    <div className="p-2.5 flex flex-col flex-1 w-full">
                      <div className="flex items-center justify-between w-full mb-0.5">
                        <span className="text-xs sm:text-sm font-extrabold text-neutral-900 dark:text-white">
                          {prod.name}
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                        )}
                      </div>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 flex-1">
                        {prod.whatsInIt}
                      </span>
                      <span className="text-sm font-extrabold text-rose-600 dark:text-rose-400 mt-1">
                        {prod.inStock ? formatFlowerRange(prod) : 'Sold out'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Candy Upgrade Toggle for Mini / Classic */}
            {(candyUpgradeTarget || candyBaseProduct) && (
              <div className="mt-3 p-3 rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <Candy className="h-4 w-4 text-amber-600 shrink-0" />
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    {candyUpgradeTarget
                      ? `Candy Upgrade: Switch to ${candyUpgradeTarget.name} (+${formatKsh(selectedProduct.candyUpgradePriceDiff ?? 0)} — ${candyUpgradeTarget.whatsInIt})`
                      : `${selectedProduct.name} selected! Tap to switch back to ${candyBaseProduct?.name}`}
                  </span>
                </div>
                <ToggleSwitch
                  checked={selectedProduct.hasCandy}
                  onChange={handleToggleCandy}
                  label="Candy upgrade"
                />
              </div>
            )}

            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">Choose your design</h3>
              <DesignGallery
                designs={designs}
                candyProductId={
                  selectedProduct.hasCandy ? selectedProduct.id : undefined
                }
                selectedId={selectedDesign?.id}
                onSelect={setSelectedDesignId}
                isLoading={catalog.isLoading}
                error={catalog.error}
                onRetry={catalog.retry}
              />
            </div>

            {/* Quantity & School Ribbon Colour */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {SITE_CONFIG.ribbonSelectionEnabled && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-neutral-500 mr-1">
                    Ribbon:
                  </span>
                  {selectedProduct.ribbonColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedRibbon(color)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        selectedRibbon === color
                          ? 'border-rose-600 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-bold'
                          : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-neutral-500">
                  Qty:
                </span>
                <QuantityStepper
                  value={quantity}
                  max={MAX_ITEM_QUANTITY}
                  onChange={(next) => {
                    payment.discardPendingOrder()
                    setQuantity(next)
                  }}
                />
              </div>
            </div>

            {selectedDesign && !selectedProduct.includesQrCard && (
              <label className="mt-3 block space-y-1 text-xs font-semibold">
                <span>Short card note (optional)</span>
                <textarea
                  value={cardMessage}
                  onChange={(event) => setCardMessage(event.target.value)}
                  rows={2}
                  maxLength={250}
                  className={inputClass}
                />
              </label>
            )}
            {/* Optional QR Voice/Video Message for Classic & Premium */}
            {selectedDesign && selectedProduct.includesQrCard && (
              <div className="mt-3">
                {!showQrRecorder && !qrMessageId ? (
                  <button
                    type="button"
                    onClick={() => setShowQrRecorder(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>
                      + Add Voice or Video Message to your included QR Card
                      (Optional)
                    </span>
                  </button>
                ) : (
                  <div className="mt-2">
                    <QrMessageRecorder
                      bouquetName={selectedProduct.name}
                      defaultRecipient={graduandName || recipientName}
                      onSaved={(doc) => {
                        setQrMessageId(doc.id)
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 2: Pickup or Address Delivery */}
          <div className="space-y-3">
            <span className={stepHeadingClass}>
              2. Pickup at Graduation or Deliver to Address *
            </span>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!activeStation}
                onClick={() => {
                  payment.discardPendingOrder()
                  setFulfillmentType('event-pickup')
                }}
                className={`flex items-center gap-2 p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  !isDelivery
                    ? 'border-rose-600 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/50 font-bold text-neutral-900 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <GraduationCap className="h-4 w-4 text-rose-600 shrink-0" />
                <div>
                  <span className="block">Event Pickup (Free)</span>
                  <span className="text-xs font-normal text-neutral-500">
                    {activeStation
                      ? 'Vendor handoff'
                      : 'No upcoming ceremonies'}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  payment.discardPendingOrder()
                  setFulfillmentType('address-delivery')
                }}
                className={`flex items-center gap-2 p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  isDelivery
                    ? 'border-rose-600 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/50 font-bold text-neutral-900 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Truck className="h-4 w-4 text-amber-600 shrink-0" />
                <div>
                  <span className="block">
                    Address Delivery (+
                    {formatKsh(pricing.deliveryFeeKsh)})
                  </span>
                  <span className="text-xs font-normal text-neutral-500">
                    Same-day / 2–4 days
                  </span>
                </div>
              </button>
            </div>

            {!isDelivery ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field
                  label="Graduation Ceremony *"
                  htmlFor="quick-station"
                  className="sm:col-span-2"
                >
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                    <select
                      id="quick-station"
                      value={activeStation.id}
                      onChange={(event) => setStationId(event.target.value)}
                      className={cn(inputClass, 'cursor-pointer pl-10')}
                    >
                      {stations.map((station) => (
                        <option key={station.id} value={station.id}>
                          {station.campus} ({station.nextGraduationDate})
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>

                <Field label="Ceremony Date">
                  <div className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300">
                    <Calendar className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>
                      {formatCeremonyDate(activeStation.nextGraduationDate)}
                    </span>
                  </div>
                </Field>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  id="quick-area"
                  label="Estate / Area *"
                  required
                  value={deliveryArea}
                  onChange={(e) => setDeliveryArea(e.target.value)}
                  placeholder="e.g. Kilimani, Juja"
                />
                <TextField
                  id="quick-address"
                  label="Street / Building *"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Apt 4B, Ring Rd"
                />
                <TextField
                  id="quick-delivery-date"
                  label="Delivery Date *"
                  type="date"
                  required
                  min={getTodayDate()}
                  value={deliveryDate}
                  onChange={(event) => setDeliveryDate(event.target.value)}
                />
                <Field label="Time Window" htmlFor="quick-window">
                  <select
                    id="quick-window"
                    value={timeSlot}
                    onChange={(event) => {
                      const slot = CEREMONY_TIME_SLOT_IDS.find(
                        (id) => id === event.target.value,
                      )
                      if (slot) setTimeSlot(slot)
                    }}
                    className={cn(inputClass, 'cursor-pointer')}
                  >
                    {CEREMONY_TIME_SLOT_IDS.map((id) => (
                      <option key={id} value={id}>
                        {CEREMONY_TIME_SLOTS[id].title} ·{' '}
                        {CEREMONY_TIME_SLOTS[id].hours}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            )}
          </div>

          {/* Step 3: Buyer Name, Graduand Name, Email & M-Pesa */}
          <div className="space-y-3">
            <span className={stepHeadingClass}>
              3. Your Details &amp; M-Pesa Number
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                id="quick-name"
                label="Your Name *"
                icon={User}
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Mary Wanjiru"
              />
              <TextField
                id="quick-graduand"
                label="Graduand's Name"
                icon={GraduationCap}
                value={graduandName}
                onChange={(e) => setGraduandName(e.target.value)}
                placeholder="Faith Njeri"
              />
              <TextField
                id="quick-email"
                label="Email Address *"
                icon={Mail}
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <TextField
                id="quick-mpesa"
                label="M-Pesa Number (07... / 01...) *"
                icon={Smartphone}
                iconClassName="text-emerald-600"
                type="tel"
                inputMode="tel"
                required
                value={mpesaPhone}
                onChange={(e) => setMpesaPhone(e.target.value)}
                placeholder="0712345678"
                className="focus:ring-emerald-500"
              />
            </div>

            <ReferralCodeBox />
          </div>

          {/* Pre-Checkout Smaller Bouquet Suggestions */}
          {smallerSuggestions.length > 0 && (
            <div className="p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Pair with a smaller bouquet for a friend?</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {smallerSuggestions.map((prod) => {
                  const isAdded = extraBouquetIds.includes(prod.id)
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleToggleExtra(prod.id)}
                      className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        isAdded
                          ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40'
                          : 'border-amber-200/80 dark:border-amber-900/60 bg-white dark:bg-neutral-900 hover:border-amber-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={prod.imageUrl}
                          alt={prod.imageAlt ?? prod.name}
                          className="h-9 w-9 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-neutral-900 dark:text-white truncate">
                            {prod.name}
                          </span>
                          <span className="block text-xs text-neutral-500">
                            +{formatKsh(prod.unitPrice)}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold shrink-0 ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Add</span>
                          </>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {payment.phase === 'awaiting' && (
            <PaymentAwaitingBanner
              phoneNumber={mpesaPhone}
              amount={totalAmount}
              onOpenOrder={
                pendingOrderId ? () => openOrder(pendingOrderId) : undefined
              }
            />
          )}

          {/* Submit Bar */}
          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              <span>
                {isDelivery
                  ? `Delivery (+${formatKsh(deliveryFee)})`
                  : `Pickup: ${activeStation.campus}`}
              </span>
              {referrer && (
                <span className="block text-emerald-600 dark:text-emerald-400 font-semibold">
                  Agent code: @{referrer.toUpperCase()}
                </span>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={payment.isBusy}
              disabled={
                !selectedDesign ||
                !selectedProduct.inStock ||
                Boolean(catalog.error) ||
                catalog.isLoading
              }
              rightIcon={<CheckCircle2 className="h-5 w-5" />}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 px-6"
            >
              {selectedDesign
                ? `Pay ${formatKsh(totalAmount)} via M-Pesa`
                : 'Choose a design to pay'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
