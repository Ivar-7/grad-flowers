// Helpers shared with the web app (it imports this file directly).
// Keep it free of imports so both bundles can load it.

/** Normalises a Kenyan mobile number to its local `07…` / `01…` form. */
export function normalizeKenyanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('254') && digits.length === 12) {
    return `0${digits.slice(3)}`
  }
  if (
    digits.length === 9 &&
    (digits.startsWith('7') || digits.startsWith('1'))
  ) {
    return `0${digits}`
  }
  return digits
}
