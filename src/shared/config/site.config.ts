const SITE_URL = 'https://azuri-flowers.vercel.app'

/** Settings that are fixed at build time. Editable copy lives in `features/content`. */
export const SITE_CONFIG = {
  siteTitle: 'Azuri Flowers | Graduation Flowers & Bouquets in Nairobi, Kenya',
  siteUrl: SITE_URL,
  ribbonSelectionEnabled: false,
} as const

/** The origin links should point at: the live page when running in a browser. */
export function getSiteOrigin(): string {
  return typeof window === 'undefined' ? SITE_URL : window.location.origin
}
