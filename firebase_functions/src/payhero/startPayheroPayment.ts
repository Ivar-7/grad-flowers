import { onCall, HttpsError } from 'firebase-functions/v2/https'
import * as logger from 'firebase-functions/logger'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import {
  PAYHERO_BASE_URL,
  getPayheroAuth,
  getChannelId,
  getCallbackUrl,
  normalizePhone,
} from './config.js'
import {
  computeAuthoritativeOrderTotal,
  UnavailableBouquetDesignError,
} from '../app/pricing.js'

const db = getFirestore()

const SAFE_ORDER_ID_REGEX = /^[A-Za-z0-9_-]{4,64}$/

interface PayheroErrorBody {
  error_code?: unknown
  error_message?: unknown
  message?: unknown
}

interface PayheroFailure {
  status: number | null
  code: string | null
  message: string
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null
}

/** Extracts PayHero's own explanation from a failed API call. */
function describePayheroError(err: unknown): PayheroFailure {
  if (axios.isAxiosError<PayheroErrorBody>(err)) {
    const body = err.response?.data
    return {
      status: err.response?.status ?? null,
      code: nonEmptyString(body?.error_code),
      message:
        nonEmptyString(body?.error_message) ??
        nonEmptyString(body?.message) ??
        err.message,
    }
  }
  return {
    status: null,
    code: null,
    message: err instanceof Error ? err.message : 'PayHero error',
  }
}

/**
 * Initiates an M-Pesa STK push via PayHero for a specific order.
 * Authoritatively computes the order total on the server from the catalog
 * prices and fulfillment type — never trusting a client-supplied amount.
 *
 * Input:
 *   { amount?, phoneNumber, description, orderId }
 *
 * Returns:
 *   { paymentId }
 */
export const startPayheroPayment = onCall(async (request) => {
  const uid = request.auth?.uid ?? null
  const clientAmount = request.data?.amount as number | undefined
  const rawPhone = request.data?.phoneNumber as string | undefined
  const description = request.data?.description as string | undefined
  const rawOrderId =
    (request.data?.orderId as string | undefined) ??
    ((request.data?.metadata as Record<string, unknown> | undefined)
      ?.orderId as string | undefined)

  if (typeof rawPhone !== 'string' || !rawPhone) {
    throw new HttpsError('invalid-argument', 'Enter the M-Pesa phone number.')
  }
  if (typeof description !== 'string' || !description) {
    throw new HttpsError('invalid-argument', 'description is required.')
  }
  if (typeof rawOrderId !== 'string' || !SAFE_ORDER_ID_REGEX.test(rawOrderId)) {
    throw new HttpsError('invalid-argument', 'A valid orderId is required.')
  }

  const orderRef = db.collection('orders').doc(rawOrderId)
  const orderSnap = await orderRef.get()
  if (!orderSnap.exists) {
    throw new HttpsError('not-found', 'Order not found.')
  }

  const orderData = orderSnap.data() as Record<string, unknown>

  if (orderData.status !== 'pending-payment') {
    throw new HttpsError(
      'failed-precondition',
      'This order is already paid or cannot be paid again.',
    )
  }

  let authoritative
  try {
    authoritative = await computeAuthoritativeOrderTotal(db, orderData)
  } catch (err) {
    if (err instanceof UnavailableBouquetDesignError) {
      throw new HttpsError(
        'failed-precondition',
        'A bouquet design is no longer available. Choose another design and try again.',
      )
    }
    logger.warn('startPayheroPayment: invalid order items', {
      orderId: rawOrderId,
      err,
    })
    throw new HttpsError(
      'invalid-argument',
      'Order items are invalid. Please start a fresh order.',
    )
  }

  const expectedAmount = authoritative.total
  if (
    typeof clientAmount === 'number' &&
    Math.ceil(clientAmount) !== expectedAmount
  ) {
    logger.warn('startPayheroPayment: client amount mismatch rejected', {
      orderId: rawOrderId,
      clientAmount,
      expectedAmount,
    })
    throw new HttpsError(
      'invalid-argument',
      `The order total has changed to KSh ${expectedAmount}. Review your basket before retrying.`,
    )
  }

  const orderOwnerId =
    typeof orderData.userId === 'string' && orderData.userId
      ? orderData.userId
      : null
  const deliveryData = (orderData.delivery ?? {}) as Record<string, unknown>
  const customerName =
    typeof deliveryData.recipientName === 'string'
      ? deliveryData.recipientName
      : 'Graduate'
  const customerEmail =
    typeof deliveryData.recipientEmail === 'string' &&
    deliveryData.recipientEmail
      ? deliveryData.recipientEmail
      : typeof orderData.userEmail === 'string'
        ? orderData.userEmail
        : ''

  if (orderOwnerId && orderOwnerId !== uid) {
    throw new HttpsError(
      'permission-denied',
      'Order belongs to a different account.',
    )
  }

  const phone = normalizePhone(rawPhone)
  if (!/^(07|01)\d{8}$/.test(phone)) {
    throw new HttpsError(
      'invalid-argument',
      'Invalid phone number. Use format 07xxxxxxxx or 01xxxxxxxx.',
    )
  }

  let channelId: number
  let callbackUrl: string
  let authorization: string
  try {
    channelId = getChannelId()
    callbackUrl = getCallbackUrl()
    authorization = getPayheroAuth()
  } catch (error) {
    logger.error('startPayheroPayment: PayHero configuration unavailable', {
      error,
    })
    throw new HttpsError('unavailable', 'M-Pesa is temporarily unavailable.', {
      userMessage:
        'M-Pesa is temporarily unavailable. Please try again shortly.',
    })
  }

  // Ensure the stored order summary reflects the server-verified totals
  await orderRef.set(
    {
      summary: {
        subtotal: authoritative.subtotal,
        deliveryFee: authoritative.deliveryFee,
        total: expectedAmount,
      },
    },
    { merge: true },
  )

  const paymentId = uuidv4()
  const paymentRef = db.collection('payments').doc(paymentId)

  await paymentRef.set({
    paymentId,
    provider: 'payhero',
    userId: uid ?? orderOwnerId,
    orderId: rawOrderId,
    customerName,
    customerEmail,
    amount: expectedAmount,
    authoritative,
    phone,
    description,
    status: 'pending',
    checkoutRequestID: null,
    confirmedVia: null,
    confirmedAt: null,
    createdAt: FieldValue.serverTimestamp(),
  })

  try {
    const response = await axios.post(
      `${PAYHERO_BASE_URL}/payments`,
      {
        amount: expectedAmount,
        phone_number: phone,
        customer_name: customerName,
        channel_id: channelId,
        provider: 'm-pesa',
        external_reference: paymentId,
        callback_url: callbackUrl,
        description,
      },
      {
        headers: {
          Authorization: `Basic ${authorization}`,
          'Content-Type': 'application/json',
        },
        timeout: 30_000,
      },
    )

    const responseData = response.data as Record<string, unknown>
    const checkoutRequestID =
      (responseData.reference as string | undefined) ??
      (responseData.CheckoutRequestID as string | undefined) ??
      null

    await paymentRef.update({ checkoutRequestID })

    return { paymentId }
  } catch (err: unknown) {
    const failure = describePayheroError(err)

    await paymentRef.update({
      status: 'failed',
      errorMessage: 'M-Pesa did not send a payment prompt. Please try again.',
    })

    // PayHero explains rejections in the response body (error_code /
    // error_message). Log it so a failed STK push is diagnosable from the
    // function logs; the user only ever sees the generic message below.
    logger.error('startPayheroPayment: STK push failed', {
      paymentId,
      uid,
      orderId: rawOrderId,
      amount: expectedAmount,
      channelId,
      httpStatus: failure.status,
      providerCode: failure.code,
      providerMessage: failure.message,
    })

    if (failure.code === 'invalid_kenyan_phone') {
      throw new HttpsError(
        'invalid-argument',
        'Invalid phone number. Use format 07xxxxxxxx or 01xxxxxxxx.',
      )
    }

    throw new HttpsError('internal', 'Failed to initiate payment.', {
      userMessage: 'M-Pesa did not send a payment prompt. Please try again.',
    })
  }
})
