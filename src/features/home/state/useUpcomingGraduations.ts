import { useSiteContent } from '@/features/content/state/useSiteContent'
import type { PickupStation } from '@/features/content/types/content.schema'
import { useNow } from './useNow'

export interface UpcomingGraduation extends PickupStation {
  /** Scheduled ceremony start in Nairobi time. */
  startsAt: number
  hasStarted: boolean
  weekday: string
  day: string
  month: string
}

const ONE_MINUTE = 60_000

const dayFormatter = new Intl.DateTimeFormat('en-KE', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Africa/Nairobi',
})

function getDateParts(timestamp: number) {
  const parts = dayFormatter.formatToParts(timestamp)
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''

  return { weekday: pick('weekday'), day: pick('day'), month: pick('month') }
}

/**
 * Stations with a ceremony still ahead (or under way today), soonest first.
 * A station drops off the list once its ceremony day is over.
 */
export function useUpcomingGraduations(): UpcomingGraduation[] {
  const { stations } = useSiteContent('calendar')
  return listUpcomingGraduations(stations, useNow(ONE_MINUTE))
}

/** A lookup that reads the clock when called, for checks at submit time. */
export function useCurrentGraduations(): () => UpcomingGraduation[] {
  const { stations } = useSiteContent('calendar')
  return () => listUpcomingGraduations(stations)
}

/** The filter behind the hooks, usable with any list of stations. */
export function listUpcomingGraduations(
  stations: readonly PickupStation[],
  now = Date.now(),
): UpcomingGraduation[] {
  return stations
    .map((station) => {
      const startsAt = Date.parse(
        `${station.nextGraduationDate}T${station.startsAtLocal || '08:00'}:00+03:00`,
      )
      const endsAt = Date.parse(`${station.nextGraduationDate}T18:00:00+03:00`)
      return { station, startsAt, endsAt }
    })
    .filter(({ endsAt }) => endsAt > now)
    .sort((a, b) => a.startsAt - b.startsAt)
    .map(({ station, startsAt }) => ({
      ...station,
      startsAt,
      hasStarted: now >= startsAt,
      ...getDateParts(startsAt),
    }))
}
