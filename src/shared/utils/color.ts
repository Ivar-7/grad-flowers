/** Tailwind text colour that stays readable on top of a `#rrggbb` background. */
export function readableTextClass(hex: string): string {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16)
  const luminance =
    (0.299 * channel(1) + 0.587 * channel(3) + 0.114 * channel(5)) / 255
  return luminance > 0.6 ? 'text-neutral-900' : 'text-white'
}
