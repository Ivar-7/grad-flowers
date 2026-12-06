import {
  useCurrentGraduations,
  useUpcomingGraduations,
} from '@/features/home/state/useUpcomingGraduations'
import { useState, type FormEvent } from 'react'
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  Truck,
} from 'lucide-react'
import {
  CEREMONY_TIME_SLOTS,
  CEREMONY_TIME_SLOT_IDS,
  type CeremonyTimeSlot,
  type DeliveryDetails,
  type FulfillmentType,
} from '../types/checkout.types'
import { DeliveryDetailsSchema } from '../types/checkout.schema'
import { ReferralCodeBox } from '@/shared/referral/ReferralCodeBox'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { formatKsh } from '@/shared/utils/currency'
import {
  formatCeremonyDate,
  getTodayDate,
  getTomorrowDate,
} from '@/shared/utils/date'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { Field, TextField, inputClass } from '@/shared/ui/Field'
import { choiceCardClass } from '@/shared/ui/choiceCard'
import { usePricing } from '@/features/content/state/useSiteContent'

interface DeliveryStepProps {
  initialValues: DeliveryDetails
  onSubmit: (details: DeliveryDetails) => void
}

export function DeliveryStep({ initialValues, onSubmit }: DeliveryStepProps) {
  const stations = useUpcomingGraduations()
  const currentGraduations = useCurrentGraduations()
  const { deliveryFeeKsh } = usePricing()
  const [selectedCampus, setSelectedCampus] = useState(
    initialValues.fulfillmentType === 'event-pickup'
      ? initialValues.campusOrVenue
      : '',
  )
  const station =
    stations.find((option) => option.campus === selectedCampus) ?? stations[0]
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(
    initialValues.fulfillmentType || 'event-pickup',
  )
  const [recipientName, setRecipientName] = useState(
    initialValues.recipientName,
  )
  const [graduandName, setGraduandName] = useState(
    initialValues.graduandName || '',
  )
  const [recipientEmail, setRecipientEmail] = useState(
    initialValues.recipientEmail,
  )
  const [recipientPhone, setRecipientPhone] = useState(
    initialValues.recipientPhone,
  )
  const [campusOrVenue, setCampusOrVenue] = useState(
    initialValues.fulfillmentType === 'address-delivery'
      ? initialValues.campusOrVenue
      : '',
  )
  const [venueAddress, setVenueAddress] = useState(
    initialValues.fulfillmentType === 'address-delivery'
      ? initialValues.venueAddress
      : '',
  )
  const [deliveryDate, setDeliveryDate] = useState(
    () =>
      (initialValues.fulfillmentType === 'address-delivery' &&
        initialValues.deliveryDate) ||
      getTomorrowDate(),
  )
  const [ceremonyTimeSlot, setCeremonyTimeSlot] = useState<CeremonyTimeSlot>(
    initialValues.ceremonyTimeSlot || 'morning-ceremony',
  )
  const [specialInstructions, setSpecialInstructions] = useState(
    initialValues.specialInstructions || '',
  )

  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isDelivery = fulfillmentType === 'address-delivery' || !station

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    try {
      if (
        !isDelivery &&
        !currentGraduations().some((option) => option.id === station?.id)
      ) {
        setErrorMessage(
          'This ceremony has ended. Choose an upcoming ceremony or address delivery.',
        )
        return
      }
      const validated = DeliveryDetailsSchema.parse({
        fulfillmentType: isDelivery ? 'address-delivery' : 'event-pickup',
        recipientName,
        graduandName: graduandName.trim() || undefined,
        recipientEmail,
        recipientPhone,
        campusOrVenue: isDelivery ? campusOrVenue : station.campus,
        venueAddress: isDelivery ? venueAddress : station.stationName,
        deliveryDate: isDelivery ? deliveryDate : station.nextGraduationDate,
        ceremonyTimeSlot,
        specialInstructions,
      })
      onSubmit(validated)
    } catch (err) {
      const normalized = normalizeError(err)
      setErrorMessage(normalized.userMessage)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
          1. Pickup or Delivery Details
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
          Choose graduation event pickup or doorstep delivery to your address
        </p>
      </div>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      {/* Fulfillment Type Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!station}
          onClick={() => setFulfillmentType('event-pickup')}
          className={choiceCardClass(!isDelivery, 'flex items-start gap-3 p-4')}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                Pick up at Graduation
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Free
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {station
                ? 'Connects you with an available vendor on graduation day.'
                : 'No upcoming pickup ceremonies.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFulfillmentType('address-delivery')}
          className={choiceCardClass(isDelivery, 'flex items-start gap-3 p-4')}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                Deliver to an Address
              </span>
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                +{formatKsh(deliveryFeeKsh)}
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Same-day if in stock, or 2–4 days when freshly sourced.
            </p>
          </div>
        </button>
      </div>

      {/* Quick Graduation Selector Pills (only for event pickup) */}
      {!isDelivery && (
        <Field label="Select Graduation Ceremony:">
          <div className="flex flex-wrap gap-2">
            {stations.map((st) => {
              const isSelected = station?.id === st.id
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedCampus(st.campus)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-rose-600 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-300 font-bold'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 hover:border-neutral-300'
                  }`}
                >
                  {st.campus}
                </button>
              )
            })}
          </div>
        </Field>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          id="recipient-name"
          label="Your Name (Buyer) *"
          icon={User}
          required
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="e.g. Mary Wanjiru"
        />
        <TextField
          id="graduand-name"
          label="Graduand's Name"
          icon={GraduationCap}
          value={graduandName}
          onChange={(e) => setGraduandName(e.target.value)}
          placeholder="e.g. Faith Njeri"
        />
        <TextField
          id="recipient-email"
          label="Email Address *"
          icon={Mail}
          type="email"
          required
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <TextField
          id="recipient-phone"
          label="Phone / WhatsApp Number (07... / 01...) *"
          icon={Phone}
          type="tel"
          required
          value={recipientPhone}
          onChange={(e) => setRecipientPhone(e.target.value)}
          placeholder="0712345678"
        />
        <TextField
          id="campus-venue"
          label={
            isDelivery ? 'Area / Estate / Town *' : 'University / Ceremony *'
          }
          icon={isDelivery ? MapPin : GraduationCap}
          required
          value={isDelivery ? campusOrVenue : station.campus}
          readOnly={!isDelivery}
          onChange={(e) => setCampusOrVenue(e.target.value)}
          placeholder={
            isDelivery
              ? 'e.g. Kilimani, Westlands, Juja, Rongai'
              : 'Select an upcoming ceremony'
          }
        />
        <TextField
          id="venue-address"
          label={
            isDelivery
              ? 'Street / Building / Apartment *'
              : 'Preferred Pickup Point *'
          }
          icon={MapPin}
          required
          value={isDelivery ? venueAddress : station.stationName}
          readOnly={!isDelivery}
          onChange={(e) => setVenueAddress(e.target.value)}
          placeholder={
            isDelivery
              ? 'e.g. Argwings Kodhek Rd, Apt 4B'
              : 'Exact pickup point confirmed via WhatsApp'
          }
        />
      </div>

      <ReferralCodeBox />

      <div className="space-y-4 pt-2">
        {isDelivery ? (
          <TextField
            id="delivery-date"
            label="Preferred Delivery Date *"
            type="date"
            required
            min={getTodayDate()}
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            fieldClassName="max-w-xs"
          />
        ) : (
          <Field label="Graduation / Collection Date" className="max-w-xs">
            <div className="flex items-center gap-2 px-3.5 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300">
              <Calendar className="h-4 w-4 text-neutral-400 shrink-0" />
              <span>{formatCeremonyDate(station.nextGraduationDate)}</span>
            </div>
          </Field>
        )}

        <Field
          label={
            isDelivery ? 'Select Delivery Window *' : 'Select Pickup Window *'
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CEREMONY_TIME_SLOT_IDS.map((id) => {
              const slot = CEREMONY_TIME_SLOTS[id]
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCeremonyTimeSlot(id)}
                  className={choiceCardClass(
                    ceremonyTimeSlot === id,
                    'flex flex-col p-3.5 rounded-xl',
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      {slot.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      <Clock className="h-3 w-3" />
                      {slot.hours}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {slot.description}
                  </p>
                </button>
              )
            })}
          </div>
        </Field>
      </div>

      <Field
        label="Delivery or Pickup Notes (Optional)"
        htmlFor="special-instructions"
      >
        <textarea
          id="special-instructions"
          rows={2}
          value={specialInstructions}
          onChange={(e) => setSpecialInstructions(e.target.value)}
          placeholder="e.g. Call 0712... on arrival, or preferred landmark."
          className={inputClass}
        />
      </Field>

      <div className="pt-4 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Continue to M-Pesa Payment
        </Button>
      </div>
    </form>
  )
}
