function toIsoDate(date: Date): string {
  return date.toISOString().split('T')[0] ?? ''
}

export function getTodayDate(): string {
  return toIsoDate(new Date())
}

export function getTomorrowDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toIsoDate(date)
}

export function formatCeremonyDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
