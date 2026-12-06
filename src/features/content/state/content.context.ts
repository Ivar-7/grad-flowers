import { createContext } from 'react'
import type { SectionData, SectionId } from '../types/content.schema'

export type ResolvedSections = { [K in SectionId]: SectionData<K> }

export interface ContentContextValue {
  sections: ResolvedSections
  /** True until the first snapshot arrives; defaults are shown meanwhile. */
  isLoading: boolean
  /** Sections an admin has saved; the rest still show the bundled defaults. */
  customised: ReadonlySet<string>
}

export const ContentContext = createContext<ContentContextValue | null>(null)
