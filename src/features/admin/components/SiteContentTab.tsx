import { useState } from 'react'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'
import { ContentContext } from '@/features/content/state/content.context'
import type { SectionId } from '@/features/content/types/content.schema'
import { cn } from '@/shared/utils/cn'
import { SECTION_META, SECTION_ORDER } from '../state/contentFields'
import { ContentEditor } from './ContentEditor'

const EDITABLE = SECTION_ORDER.filter((id) => id !== 'pricing')

/** Pick a block of site copy to edit. */
export function SiteContentTab() {
  const { customised } = useRequiredContext(
    ContentContext,
    'SiteContentTab',
    'ContentProvider',
  )
  const [selected, setSelected] = useState<SectionId>(EDITABLE[0]!)

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <nav aria-label="Site sections" className="lg:col-span-4">
        <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {EDITABLE.map((id) => (
            <li key={id}>
              <button
                type="button"
                aria-current={selected === id ? 'true' : undefined}
                onClick={() => setSelected(id)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
                  selected === id
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800',
                )}
              >
                {SECTION_META[id].label}
                {customised.has(id) && (
                  <span
                    className="size-2 shrink-0 rounded-full bg-emerald-500"
                    title="Edited"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="lg:col-span-8">
        <ContentEditor key={selected} sectionId={selected} />
      </div>
    </div>
  )
}
