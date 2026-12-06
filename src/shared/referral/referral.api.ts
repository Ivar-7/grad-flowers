import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'

interface ReferralValidationResult {
  valid: boolean
  code: string | null
}

/** Lower-cases and strips a typed or linked code; null when it is too short to be real. */
export function normalizeReferralCode(
  raw: string | null | undefined,
): string | null {
  const code = (raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32)
  return code.length >= 2 ? code : null
}

/**
 * Validates a typed agent/seller referral code against the public-safe
 * `referralCodes/{code}` lookup collection (no PII or sales totals exposed).
 */
export async function validateReferralCode(
  rawCode: string,
): Promise<ReferralValidationResult> {
  const code = normalizeReferralCode(rawCode)
  if (!code) {
    return { valid: false, code: null }
  }

  try {
    const snap = await getDoc(doc(db, 'referralCodes', code))
    if (!snap.exists()) {
      return { valid: false, code }
    }
    const data = snap.data() as { active?: boolean }
    return { valid: data.active !== false, code }
  } catch {
    return { valid: false, code }
  }
}
