import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { watchSiteContent } from '../api/content.api'
import { SECTION_DEFAULTS } from '../types/content.defaults'
import {
  SECTION_SCHEMAS,
  type SectionData,
  type SectionId,
} from '../types/content.schema'
import { ContentContext, type ResolvedSections } from './content.context'

interface ContentProviderProps {
  children: ReactNode
}

function resolveSection<K extends SectionId>(
  id: K,
  raw: unknown,
): SectionData<K> {
  if (raw === undefined && id !== 'pricing') return SECTION_DEFAULTS[id]
  const parsed = SECTION_SCHEMAS[id].safeParse(raw)
  if (parsed.success) return parsed.data as SectionData<K>

  logError(normalizeError(parsed.error), {
    feature: 'content',
    action: 'resolveSection',
    metadata: { id },
  })
  return SECTION_DEFAULTS[id]
}

function resolveAll(saved: ReadonlyMap<string, unknown>): ResolvedSections {
  const entries = (Object.keys(SECTION_DEFAULTS) as SectionId[]).map((id) => [
    id,
    resolveSection(id, saved.get(id)),
  ])
  return Object.fromEntries(entries) as ResolvedSections
}

/** Serves the editable site copy, falling back to bundled defaults. */
export function ContentProvider({ children }: ContentProviderProps) {
  const [saved, setSaved] = useState<ReadonlyMap<string, unknown>>(new Map())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(
    () =>
      watchSiteContent(
        (sections) => {
          setSaved(sections)
          setIsLoading(false)
        },
        (cause) => {
          logError(
            normalizeError(cause, 'Could not load the latest site content.'),
            { feature: 'content', action: 'watchSiteContent' },
          )
          setIsLoading(false)
        },
      ),
    [],
  )

  const value = useMemo(
    () => ({
      sections: resolveAll(saved),
      isLoading,
      customised: new Set(saved.keys()),
    }),
    [saved, isLoading],
  )

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  )
}
