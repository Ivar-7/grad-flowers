const SWATCHES: Record<string, string> = {
  red: 'bg-red-600',
  pink: 'bg-pink-400',
  white: 'bg-white',
  cream: 'bg-amber-50',
  yellow: 'bg-yellow-400',
  peach: 'bg-orange-300',
  orange: 'bg-orange-500',
  purple: 'bg-purple-600',
  blue: 'bg-blue-500',
  green: 'bg-emerald-600',
}

/** Tailwind background for a flower colour name, neutral when it is not a known colour. */
export function colourSwatchClass(name: string): string {
  return SWATCHES[name.trim().toLowerCase()] ?? 'bg-neutral-400'
}
