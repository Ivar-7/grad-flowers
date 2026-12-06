import { useState } from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import {
  resetSiteSection,
  saveSiteSection,
} from '@/features/content/api/content.api'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'
import { ContentContext } from '@/features/content/state/content.context'
import { SECTION_DEFAULTS } from '@/features/content/types/content.defaults'
import {
  EDIT_SCHEMAS,
  SECTION_SCHEMAS,
  type SectionId,
} from '@/features/content/types/content.schema'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { logError } from '@/shared/errors/error-logger'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { SECTION_META } from '../state/contentFields'
import type { Draft } from '../types/admin.types'
import { FieldForm } from './fields/FieldForm'
import { issuesFrom, type Issue } from '../state/issues'
import { ValidationIssues } from './ValidationIssues'

interface ContentEditorProps {
  sectionId: SectionId
}

/** Edits one block of site copy. Mount with `key={sectionId}` so each section starts fresh. */
export function ContentEditor({ sectionId }: ContentEditorProps) {
  const meta = SECTION_META[sectionId]
  const { sections, customised } = useRequiredContext(
    ContentContext,
    'ContentEditor',
    'ContentProvider',
  )
  const [draft, setDraft] = useState<Draft>(
    () => structuredClone(sections[sectionId]) as Draft,
  )
  const [issues, setIssues] = useState<Issue[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const isCustomised = customised.has(sectionId)

  const handleSave = async () => {
    setNotice(null)
    setErrorMessage(null)
    const check = (
      EDIT_SCHEMAS[sectionId] ?? SECTION_SCHEMAS[sectionId]
    ).safeParse(draft)
    if (!check.success) {
      setIssues(issuesFrom(check.error))
      return
    }
    setIssues([])
    setIsBusy(true)
    try {
      await saveSiteSection(sectionId, draft)
      setNotice('Saved. The site now shows your changes.')
    } catch (cause) {
      const error = normalizeError(cause, 'Could not save your changes.')
      logError(error, {
        feature: 'admin',
        action: 'saveSiteSection',
        metadata: { sectionId },
      })
      setErrorMessage(error.userMessage)
    } finally {
      setIsBusy(false)
    }
  }

  const handleReset = async () => {
    if (
      !window.confirm('Remove your changes and go back to the original text?')
    )
      return
    setNotice(null)
    setErrorMessage(null)
    setIsBusy(true)
    try {
      await resetSiteSection(sectionId)
      setDraft(structuredClone(SECTION_DEFAULTS[sectionId]) as Draft)
      setNotice('Reset to the original text.')
    } catch (cause) {
      const error = normalizeError(cause, 'Could not reset this section.')
      logError(error, {
        feature: 'admin',
        action: 'resetSiteSection',
        metadata: { sectionId },
      })
      setErrorMessage(error.userMessage)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <section aria-labelledby="content-editor-title" className="space-y-5">
      <header>
        <h2
          id="content-editor-title"
          className="font-display text-2xl font-semibold"
        >
          {meta.label}
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Shown on: {meta.where}.{' '}
          {isCustomised
            ? 'You have changed this section.'
            : 'Still showing the original text.'}
        </p>
      </header>

      <FieldForm fields={meta.fields} value={draft} onChange={setDraft} />

      <ValidationIssues issues={issues} />
      {errorMessage && <ErrorAlert message={errorMessage} />}
      {notice && (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {notice}
        </p>
      )}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-neutral-200 bg-white/95 py-4 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-950/95">
        <Button onClick={handleSave} isLoading={isBusy}>
          Save changes
        </Button>
        {isCustomised && (
          <Button
            variant="ghost"
            onClick={handleReset}
            disabled={isBusy}
            leftIcon={<RotateCcw className="size-4" aria-hidden="true" />}
          >
            Reset to original
          </Button>
        )}
      </div>
    </section>
  )
}
