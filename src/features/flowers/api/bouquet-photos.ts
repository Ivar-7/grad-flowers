const EXAMPLES_PATH = '/images/bouquets/examples/'

export const BOUQUET_EXAMPLES = {
  singleRed: {
    imageUrl: `${EXAMPLES_PATH}single-crimson-rose.webp`,
    imageAlt: 'One red rose with white gypsophila in clear wrap',
  },
  singlePink: {
    imageUrl: `${EXAMPLES_PATH}single-pink-rose.webp`,
    imageAlt: 'One blush-pink rose with white gypsophila in clear wrap',
  },
  miniPinkRed: {
    imageUrl: `${EXAMPLES_PATH}mini-pink-red.webp`,
    imageAlt: 'Small posy of pink and red roses, ivory mums and gypsophila',
  },
  miniVelvet: {
    imageUrl: `${EXAMPLES_PATH}mini-velvet-red.webp`,
    imageAlt: 'Small posy of red roses and white mums in black and gold wrap',
  },
  classicBlush: {
    imageUrl: `${EXAMPLES_PATH}classic-blush.webp`,
    imageAlt:
      'Medium bouquet of pink roses, ivory roses and mums in blush wrap',
  },
  classicBlackGold: {
    imageUrl: `${EXAMPLES_PATH}classic-black-gold.webp`,
    imageAlt:
      'Medium bouquet of red roses and gypsophila in black and gold wrap',
  },
  classicHatbox: {
    imageUrl: `${EXAMPLES_PATH}classic-hatbox.webp`,
    imageAlt: 'Medium arrangement of red and ivory roses in a black hatbox',
  },
  premiumHatbox: {
    imageUrl: `${EXAMPLES_PATH}premium-hatbox-reds.webp`,
    imageAlt:
      'Large black hatbox filled with red and ivory roses and gypsophila',
  },
} as const

export const SWEETS_EXAMPLE_URL = `${EXAMPLES_PATH}sweets.webp`

export function isExamplePhoto(imageUrl: string): boolean {
  return imageUrl.startsWith(EXAMPLES_PATH)
}

type BouquetPhotoFields = { imageUrl: string; imageAlt?: string }

// Older published documents share photos across sizes. Match the original URL
// and category together so a custom admin upload and larger sizes keep their own photos.
const LEGACY_PHOTOS = new Map<string, BouquetPhotoFields>([
  ['single: pink-spray-roses.jpg', BOUQUET_EXAMPLES.singlePink],
  ['mini: pink-red-roses.jpg', BOUQUET_EXAMPLES.miniPinkRed],
  ['mini: black-red-roses.jpg', BOUQUET_EXAMPLES.miniVelvet],
  ['mini-candy: black-red-roses.jpg', BOUQUET_EXAMPLES.miniVelvet],
  ['classic: blush-luxury.jpg', BOUQUET_EXAMPLES.classicBlush],
  ['classic: black-red-roses.jpg', BOUQUET_EXAMPLES.classicBlackGold],
  ['classic: hatbox.jpg', BOUQUET_EXAMPLES.classicHatbox],
  ['classic-candy: hatbox.jpg', BOUQUET_EXAMPLES.classicHatbox],
  ['premium: hatbox.jpg', BOUQUET_EXAMPLES.premiumHatbox],
])

export function resolveBouquetPhoto<T extends BouquetPhotoFields>(
  category: string,
  bouquet: T,
): T {
  const originalFolder = '/images/bouquets/'
  if (!bouquet.imageUrl.startsWith(originalFolder)) return bouquet
  const filename = bouquet.imageUrl.slice(originalFolder.length)
  const replacement = LEGACY_PHOTOS.get(`${category}: ${filename}`)
  return replacement ? { ...bouquet, ...replacement } : bouquet
}
