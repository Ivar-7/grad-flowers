import { useEffect, useRef, useState, type FormEvent } from 'react'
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
  AlertCircle,
  CheckCircle2,
  Calendar,
  GraduationCap,
  Truck,
  Tag,
  Sparkles,
  Plus,
} from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import { useAuth } from '@/features/auth/state/useAuth'
import { useReferral } from '@/shared/referral/useReferral'
import { validateReferralCode } from '@/shared/referral/referral.api'
import {
  SEEDED_FLOWERS,
  formatFlowerRange,
  getFlowerImageAlt,
} from '@/features/flowers/api/flower-catalog'
import { getProductDesigns } from '@/features/flowers/api/designs.api'
import { useDesigns } from '@/features/flowers/state/useDesigns'
import { useFlowers } from '@/features/flowers/state/useFlowers'
import { DesignGallery } from '@/features/flowers/components/DesignGallery'
import { designCartItem } from '@/features/cart/state/designCartItem'
import type { QuickOrderOptions } from '@/features/cart/types/cart.types'
import {
  getUpcomingGraduations,
  useUpcomingGraduations,
} from '@/features/home/state/useUpcomingGraduations'
import { logError } from '@/shared/errors/error-logger'
import { QrMessageRecorder } from '@/features/qr/components/QrMessageRecorder'
import { SITE_CONFIG } from '@/shared/config/site.config'
import {
  type CeremonyTimeSlot,
  type FulfillmentType,
  type Order,
} from '../types/checkout.types'
import {
  DeliveryDetailsSchema,
  normalizeKenyanPhone,
} from '../types/checkout.schema'
import { createOrder, saveSessionReceipt } from '../api/orders.api'
import { usePayheroCheckout } from '../state/usePayheroCheckout'
import { Button } from '@/shared/ui/Button'
import { Badge } from '@/shared/ui/Badge'
import { formatKsh } from '@/shared/utils/currency'
import { normalizeError } from '@/shared/errors/error-normalizer'

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0] ?? ''
}

function getDefaultDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0] ?? ''
}

function formatCeremonyDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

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
  const { user } = useAuth()
  const { referrer, setReferrer, clearReferrer } = useReferral()
  const navigate = useNavigate()
  const checkout = usePayheroCheckout()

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
  const catalog = useFlowers()
  const designCatalog = useDesigns()
  const stations = useUpcomingGraduations()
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
    initialOptions.date || getDefaultDate(),
  )
  const [recipientName, setRecipientName] = useState<string>('')
  const [graduandName, setGraduandName] = useState(
    initialOptions.graduandTag === 'Hongera!'
      ? ''
      : (initialOptions.graduandTag ?? ''),
  )
  const [recipientEmail, setRecipientEmail] = useState<string>('')
  const [mpesaPhone, setMpesaPhone] = useState<string>('')
  const [refInput, setRefInput] = useState<string>(referrer ?? '')
  const [refStatus, setRefStatus] = useState<
    'idle' | 'checking' | 'valid' | 'invalid'
  >(referrer ? 'valid' : 'idle')
  const [showQrRecorder, setShowQrRecorder] = useState<boolean>(false)
  const [qrMessageId, setQrMessageId] = useState(initialOptions.qrMessageId)
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitting = useRef(false)
  const pendingOrderRef = useRef<Order | null>(null)
  const pendingInput = useRef<string | null>(null)

  const products = catalog.isLoading ? SEEDED_FLOWERS : catalog.flowers
  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ??
    SEEDED_FLOWERS.find((product) => product.id === 'classic')!
  const designs = getProductDesigns(designCatalog.designs, selectedProduct.id)
  const selectedDesign =
    designs.find((design) => design.id === selectedDesignId) ?? designs[0]

  const smallerSuggestions = products
    .filter(
      (flower) =>
        ['mini', 'mini-candy', 'single'].includes(flower.id) &&
        flower.id !== selectedProduct.id,
    )
    .flatMap((flower) =>
      getProductDesigns(designCatalog.designs, flower.id)
        .slice(0, 1)
        .map((design) => ({
          ...designCartItem(flower, design, 1),
          id: `${flower.id}-${design.id}`,
          totalPrice: design.price,
        })),
    )
    .slice(0, 2)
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
  const deliveryFee = isDelivery ? SITE_CONFIG.sameDayDeliveryFeeKsh : 0
  const extrasTotal = extraProducts.reduce(
    (sum, product) => sum + product.unitPrice,
    0,
  )
  const subtotalAmount = (selectedDesign?.price ?? 0) * quantity + extrasTotal
  const totalAmount = subtotalAmount + deliveryFee

  const isBusy =
    isSubmitting ||
    checkout.phase === 'initiating' ||
    checkout.phase === 'awaiting'
  const combinedError = formError ?? checkout.errorMessage

  useEffect(() => {
    if (checkout.phase !== 'paid' || !pendingOrderRef.current) return
    const confirmedOrder: Order = {
      ...pendingOrderRef.current,
      status: 'confirmed',
    }
    saveSessionReceipt(confirmedOrder)
    const id = confirmedOrder.id
    closeQuickOrder()
    navigate(`/order-success/${id}`)
  }, [checkout.phase, closeQuickOrder, navigate])

  const handleToggleCandy = () => {
    const next = candyUpgradeTarget ?? candyBaseProduct
    if (next) setSelectedProductId(next.id)
  }

  const handleToggleExtra = (id: string) => {
    pendingOrderRef.current = null
    setPendingOrder(null)
    setExtraBouquetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleApplyRef = async () => {
    const trimmed = refInput.trim()
    if (!trimmed) {
      clearReferrer()
      setRefStatus('idle')
      return
    }
    setRefStatus('checking')
    const result = await validateReferralCode(trimmed)
    if (result.valid && result.code) {
      setReferrer(result.code)
      setRefInput(result.code)
      setRefStatus('valid')
    } else {
      clearReferrer()
      setRefStatus('invalid')
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (submitting.current || isBusy) return
    if (!selectedDesign || designCatalog.error || catalog.isLoading) {
      setFormError('Choose a bouquet design to continue.')
      return
    }
    if (
      !isDelivery &&
      !getUpcomingGraduations().some(
        (station) => station.id === activeStation.id,
      )
    ) {
      setFormError(
        'This ceremony has ended. Choose an upcoming ceremony or address delivery.',
      )
      return
    }

    const cleanName = recipientName.trim()
    if (cleanName.length < 2) {
      setFormError('Please enter your name.')
      return
    }

    const cleanEmail = recipientEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.')
      return
    }

    const cleanPhone = normalizeKenyanPhone(mpesaPhone)
    if (!/^(07|01)\d{8}$/.test(cleanPhone)) {
      setFormError('Enter a valid Kenyan M-Pesa number, e.g. 0712345678.')
      return
    }

    if (
      isDelivery &&
      (deliveryArea.trim().length < 2 || deliveryAddress.trim().length < 3)
    ) {
      setFormError(
        'Please enter your delivery area and street/building address.',
      )
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    try {
      const delivery = DeliveryDetailsSchema.parse({
        fulfillmentType: isDelivery ? 'address-delivery' : 'event-pickup',
        recipientName: cleanName,
        graduandName: graduandName.trim() || undefined,
        recipientEmail: cleanEmail,
        recipientPhone: cleanPhone,
        campusOrVenue: isDelivery ? deliveryArea.trim() : activeStation.campus,
        venueAddress: isDelivery
          ? deliveryAddress.trim()
          : activeStation.stationName,
        deliveryDate: isDelivery
          ? deliveryDate
          : activeStation.nextGraduationDate,
        ceremonyTimeSlot: timeSlot,
      })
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
      const input = {
        userId: user?.uid ?? null,
        userEmail: cleanEmail,
        referrer,
        qrMessageId: mainItem.qrMessageId,
        items: [mainItem, ...extraProducts],
        summary: { subtotal: subtotalAmount, deliveryFee, total: totalAmount },
        delivery,
        paymentMethod: 'mpesa' as const,
      }
      const fingerprint = JSON.stringify(input)
      if (!pendingOrderRef.current || pendingInput.current !== fingerprint) {
        const created = await createOrder(input)
        pendingInput.current = fingerprint
        pendingOrderRef.current = created
        setPendingOrder(created)
      }

      await checkout.start({
        amount: totalAmount,
        phoneNumber: cleanPhone,
        description: `${SITE_CONFIG.brandName} ${selectedProduct.name} (${pendingOrderRef.current.id})`,
        orderId: pendingOrderRef.current.id,
        userId: user ? user.uid : null,
      })
    } catch (err) {
      const normalized = normalizeError(
        err,
        'Could not save your order. Please try again.',
      )
      logError(normalized, { feature: 'checkout', action: 'quickOrder' })
      setFormError(normalized.userMessage)
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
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
        onKeyDown={(event) => {
          if (event.key === 'Escape') closeQuickOrder()
        }}
        className="relative z-10 w-full max-w-2xl max-h-screen overflow-y-auto rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl"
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
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{combinedError}</span>
              </div>
              {pendingOrder && (
                <button
                  type="button"
                  onClick={() => {
                    const id = pendingOrder.id
                    closeQuickOrder()
                    navigate(`/order-success/${id}`)
                  }}
                  className="shrink-0 font-bold underline cursor-pointer"
                >
                  View Order Pass →
                </button>
              )}
            </div>
          )}

          {/* Step 1: Pick Bouquet with Real Sample Photos */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-2.5">
              1. Pick Your Bouquet
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {products.map((prod) => {
                const isSelected = prod.id === selectedProduct.id
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      pendingOrderRef.current = null
                      setPendingOrder(null)
                      setSelectedProductId(prod.id)
                      setSelectedDesignId(undefined)
                      setExtraBouquetIds((prev) =>
                        prev.filter((id) => !id.startsWith(`${prod.id}-`)),
                      )
                    }}
                    className={`flex flex-col text-left overflow-hidden rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-600 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/50 ring-2 ring-rose-500/20'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300'
                    }`}
                  >
                    <img
                      src={prod.imageUrl}
                      alt={getFlowerImageAlt(prod)}
                      className="h-20 w-full object-cover bg-neutral-100 dark:bg-neutral-800"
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
                        {formatFlowerRange(prod)}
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
                      ? `Candy Upgrade: Switch to ${candyUpgradeTarget.name} (+${formatKsh(selectedProduct.candyUpgradePriceDiff ?? 150)} — ${candyUpgradeTarget.whatsInIt})`
                      : `${selectedProduct.name} selected! Tap to switch back to ${candyBaseProduct?.name}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleCandy}
                  className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    selectedProduct.hasCandy
                      ? 'bg-amber-500 justify-end'
                      : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-2xs" />
                </button>
              </div>
            )}

            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">Choose your design</h3>
              <DesignGallery
                designs={designs}
                selectedId={selectedDesign?.id}
                onSelect={setSelectedDesignId}
                isLoading={catalog.isLoading || designCatalog.isLoading}
                error={designCatalog.error}
                onRetry={designCatalog.retry}
              />
            </div>

            {/* Quantity & School Ribbon Colour */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {SITE_CONFIG.ribbonSelectionEnabled && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-neutral-500 mr-1">
                    Ribbon:
                  </span>
                  {[
                    'Royal Blue',
                    'Gold',
                    'Crimson Red',
                    'Emerald Green',
                    'Purple',
                    'White',
                  ].map((color) => (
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
                <div className="flex items-center rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900">
                  <button
                    type="button"
                    onClick={() => {
                      pendingOrderRef.current = null
                      setPendingOrder(null)
                      setQuantity((q) => Math.max(1, q - 1))
                    }}
                    className="px-2.5 py-1 text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-xs font-bold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      pendingOrderRef.current = null
                      setPendingOrder(null)
                      setQuantity((q) => Math.min(100, q + 1))
                    }}
                    className="px-2.5 py-1 text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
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
                  className="w-full rounded-xl border border-neutral-300 bg-white p-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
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
            <span className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              2. Pickup at Graduation or Deliver to Address *
            </span>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!activeStation}
                onClick={() => {
                  pendingOrderRef.current = null
                  setPendingOrder(null)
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
                  pendingOrderRef.current = null
                  setPendingOrder(null)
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
                    {formatKsh(SITE_CONFIG.sameDayDeliveryFeeKsh)})
                  </span>
                  <span className="text-xs font-normal text-neutral-500">
                    Same-day / 2–4 days
                  </span>
                </div>
              </button>
            </div>

            {!isDelivery ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="quick-station"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Graduation Ceremony *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                    <select
                      id="quick-station"
                      value={activeStation.id}
                      onChange={(event) => setStationId(event.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
                    >
                      {stations.map((station) => (
                        <option key={station.id} value={station.id}>
                          {station.campus} ({station.nextGraduationDate})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Ceremony Date
                  </span>
                  <div className="flex items-center gap-2 w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300">
                    <Calendar className="h-4 w-4 text-neutral-400 shrink-0" />
                    <span>
                      {formatCeremonyDate(activeStation.nextGraduationDate)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="quick-area"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Estate / Area *
                  </label>
                  <input
                    id="quick-area"
                    type="text"
                    required
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    placeholder="e.g. Kilimani, Juja"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-address"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Street / Building *
                  </label>
                  <input
                    id="quick-address"
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g. Apt 4B, Ring Rd"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-delivery-date"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Delivery Date *
                  </label>
                  <input
                    id="quick-delivery-date"
                    type="date"
                    required
                    min={getTodayDate()}
                    value={deliveryDate}
                    onClick={(event) => {
                      try {
                        event.currentTarget.showPicker()
                      } catch {
                        // Browser does not support programmatic date picker opening
                      }
                    }}
                    onChange={(event) => setDeliveryDate(event.target.value)}
                    className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white dark:scheme-dark focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-window"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Time Window
                  </label>
                  <select
                    id="quick-window"
                    value={timeSlot}
                    onChange={(e) =>
                      setTimeSlot(e.target.value as CeremonyTimeSlot)
                    }
                    className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
                  >
                    <option value="morning-ceremony">
                      Morning (7–9:30 AM)
                    </option>
                    <option value="midday-ceremony">Midday (10–1 PM)</option>
                    <option value="afternoon-ceremony">
                      Afternoon (1:30–4:30 PM)
                    </option>
                    <option value="evening-banquet">Evening (5–7:30 PM)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Buyer Name, Graduand Name, Email & M-Pesa */}
          <div className="space-y-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              3. Your Details &amp; M-Pesa Number
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="quick-name"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  Your Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    id="quick-name"
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Mary Wanjiru"
                    className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-graduand"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  Graduand&apos;s Name
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    id="quick-graduand"
                    type="text"
                    value={graduandName}
                    onChange={(e) => setGraduandName(e.target.value)}
                    placeholder="Faith Njeri"
                    className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="quick-email"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    id="quick-email"
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-mpesa"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  M-Pesa Number (07... / 01...) *
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                  <input
                    id="quick-mpesa"
                    type="tel"
                    inputMode="tel"
                    required
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    placeholder="0712345678"
                    className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Agent / Referral Code Box */}
            <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 space-y-1.5">
              <label
                htmlFor="quick-ref"
                className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Agent / Referral Code (Optional — e.g. PETTI)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                  <input
                    id="quick-ref"
                    type="text"
                    value={refInput}
                    onChange={(e) => {
                      setRefInput(e.target.value)
                      setRefStatus('idle')
                    }}
                    placeholder="Type code (e.g. PETTI)"
                    className="w-full pl-8 pr-3 py-1.5 text-xs uppercase font-mono rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:normal-case placeholder:font-sans"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  isLoading={refStatus === 'checking'}
                  onClick={handleApplyRef}
                >
                  Apply
                </Button>
              </div>
              {refStatus === 'valid' && referrer && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  ✓ Agent code @{referrer.toUpperCase()} verified
                </p>
              )}
              {refStatus === 'invalid' && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Code not found — check spelling or leave blank.
                </p>
              )}
            </div>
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

          {checkout.phase === 'awaiting' && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 shrink-0 animate-bounce" />
                <span>
                  M-Pesa STK Push sent! Enter your PIN on{' '}
                  <strong>{mpesaPhone}</strong> to pay{' '}
                  <strong>{formatKsh(totalAmount)}</strong>.
                </span>
              </div>
              {pendingOrder && (
                <button
                  type="button"
                  onClick={() => {
                    const id = pendingOrder.id
                    closeQuickOrder()
                    navigate(`/order-success/${id}`)
                  }}
                  className="shrink-0 font-bold underline cursor-pointer"
                >
                  Open Receipt →
                </button>
              )}
            </div>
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
              isLoading={isBusy}
              disabled={
                !selectedDesign ||
                Boolean(designCatalog.error) ||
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
