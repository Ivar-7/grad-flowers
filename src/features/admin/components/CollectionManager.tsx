import { useMemo, useState } from 'react'
import type { z } from 'zod'
import { CheckCircle2, ImageOff, Plus } from 'lucide-react'
import { ErrorState } from '@/shared/errors/ErrorState'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import type { AppError } from '@/shared/errors/app-error'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { LoadingState } from '@/shared/ui/LoadingState'
import type { Draft, FieldSpec } from '../types/admin.types'
import { FieldForm } from './fields/FieldForm'
import { issuesFrom, type Issue } from '../state/issues'
import { ValidationIssues } from './ValidationIssues'

export interface ManagedItem extends Draft {
  id: string
}

export interface ItemSummary {
  title: string
  subtitle?: string
  imageUrl?: string
  badges?: { label: string; tone?: 'success' | 'warning' | 'default' }[]
}

interface CollectionManagerProps {
  /** Singular name for buttons, e.g. "design". */
  noun: string
  items: readonly ManagedItem[]
  isLoading: boolean
  error: AppError | null
  onRetry: () => void
  fields: readonly FieldSpec[]
  schema: z.ZodType
  /** The draft a new item starts from. */
  newItem?: () => Draft
  /** Which field new ids are made from. Required with `newItem`. */
  idSource?: string
  summarize: (item: ManagedItem) => ItemSummary
  save: (value: ManagedItem) => Promise<void>
  remove?: (id: string) => Promise<void>
  removeLabel?: string
  /** A reason the draft cannot be saved, beyond what the schema checks. */
  extraProblem?: (draft: Draft) => string | null
  /** Items to offer when the collection is empty. */
  starterItems?: readonly Draft[]
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'item'
  )
}

/** A list of records with a form to add, edit and remove them. Used by every admin collection. */
export function CollectionManager({
  noun,
  items,
  isLoading,
  error,
  onRetry,
  fields,
  schema,
  newItem,
  idSource,
  summarize,
  save,
  remove,
  removeLabel = 'Delete',
  extraProblem,
  starterItems,
}: CollectionManagerProps) {
  const [editing, setEditing] = useState<{
    draft: Draft
    isNew: boolean
  } | null>(null)
  const [issues, setIssues] = useState<Issue[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const takenIds = useMemo(() => new Set(items.map((item) => item.id)), [items])

  const report = (cause: unknown, action: string, fallback: string) => {
    const failure = normalizeError(cause, fallback)
    logError(failure, { feature: 'admin', action })
    setErrorMessage(failure.userMessage)
  }

  const open = (draft: Draft, isNew: boolean) => {
    setEditing({ draft, isNew })
    setIssues([])
    setErrorMessage(null)
    setNotice(null)
    setConfirmingDelete(false)
  }

  const handleSave = async () => {
    if (!editing) return
    setNotice(null)
    setErrorMessage(null)

    const draft = editing.draft
    const id = editing.isNew
      ? uniqueId(
          String(draft.id || slugify(String(draft[idSource ?? 'name'] ?? ''))),
        )
      : String(draft.id)
    const candidate = { ...draft, id }

    const check = schema.safeParse(candidate)
    if (!check.success) {
      setIssues(issuesFrom(check.error))
      return
    }
    const problem = extraProblem?.(candidate)
    if (problem) {
      setIssues([{ path: '', message: problem }])
      return
    }
    setIssues([])

    setIsBusy(true)
    try {
      await save(candidate as ManagedItem)
      setEditing(null)
      setNotice(`Saved ${noun}.`)
    } catch (cause) {
      report(cause, 'saveItem', `Could not save this ${noun}.`)
    } finally {
      setIsBusy(false)
    }
  }

  function uniqueId(base: string): string {
    if (!takenIds.has(base)) return base
    let suffix = 2
    while (takenIds.has(`${base}-${suffix}`)) suffix += 1
    return `${base}-${suffix}`
  }

  const handleRemove = async () => {
    if (!editing || !remove) return
    setIsBusy(true)
    setErrorMessage(null)
    try {
      await remove(String(editing.draft.id))
      setEditing(null)
      setNotice(
        removeLabel === 'Delete'
          ? `Deleted ${noun}.`
          : 'Reset to the original.',
      )
    } catch (cause) {
      report(cause, 'removeItem', `Could not remove this ${noun}.`)
    } finally {
      setIsBusy(false)
      setConfirmingDelete(false)
    }
  }

  const handleSeed = async () => {
    if (!starterItems) return
    setIsBusy(true)
    setErrorMessage(null)
    try {
      for (const item of starterItems) await save(item as ManagedItem)
      setNotice(`Added ${starterItems.length} starter ${noun}s.`)
    } catch (cause) {
      report(cause, 'seedItems', `Could not add the starter ${noun}s.`)
    } finally {
      setIsBusy(false)
    }
  }

  if (isLoading) return <LoadingState message={`Loading ${noun}s...`} />
  if (error)
    return (
      <ErrorState
        error={error}
        title={`Could not load ${noun}s`}
        onRetry={onRetry}
        actionLabel="Try again"
      />
    )

  return (
    <div className="space-y-6">
      {notice && (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {notice}
        </p>
      )}

      {editing ? (
        <section
          aria-label={editing.isNew ? `New ${noun}` : `Edit ${noun}`}
          className="space-y-5 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"
        >
          <h3 className="font-display text-xl font-semibold">
            {editing.isNew ? `New ${noun}` : `Edit ${noun}`}
          </h3>
          <FieldForm
            fields={fields}
            value={editing.draft}
            onChange={(draft) => setEditing({ ...editing, draft })}
          />
          <ValidationIssues issues={issues} />
          {errorMessage && <ErrorAlert message={errorMessage} />}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleSave} isLoading={isBusy}>
              Save {noun}
            </Button>
            <Button
              variant="ghost"
              onClick={() => setEditing(null)}
              disabled={isBusy}
            >
              Cancel
            </Button>
            {!editing.isNew && remove && (
              <div className="ml-auto flex items-center gap-2">
                {confirmingDelete ? (
                  <>
                    <span className="text-xs text-neutral-600 dark:text-neutral-400">
                      Are you sure?
                    </span>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={handleRemove}
                      isLoading={isBusy}
                    >
                      Yes, {removeLabel.toLowerCase()}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      No
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    {removeLabel}
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {items.length} {noun}
              {items.length === 1 ? '' : 's'}
            </p>
            {newItem && (
              <Button
                onClick={() => open(newItem(), true)}
                leftIcon={<Plus className="size-4" aria-hidden="true" />}
              >
                New {noun}
              </Button>
            )}
          </div>
          {errorMessage && <ErrorAlert message={errorMessage} />}

          {items.length === 0 ? (
            <EmptyState
              title={`No ${noun}s yet`}
              description={
                starterItems
                  ? `Start from our ready-made ${noun}s, or add your own.`
                  : `Add your first ${noun}.`
              }
              action={
                starterItems ? (
                  <Button onClick={handleSeed} isLoading={isBusy}>
                    Load starter {noun}s
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((item) => {
                const summary = summarize(item)
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => open(structuredClone(item), false)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-neutral-200 p-3 text-left transition-colors hover:border-rose-400 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:border-neutral-800 dark:hover:border-rose-500"
                    >
                      <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                        {summary.imageUrl ? (
                          <img
                            src={summary.imageUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          <ImageOff
                            className="size-5 text-neutral-400"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-neutral-900 dark:text-white">
                          {summary.title}
                        </span>
                        {summary.subtitle && (
                          <span className="block truncate text-sm text-neutral-600 dark:text-neutral-400">
                            {summary.subtitle}
                          </span>
                        )}
                        {summary.badges && summary.badges.length > 0 && (
                          <span className="mt-1 flex flex-wrap gap-1">
                            {summary.badges.map((badge) => (
                              <Badge
                                key={badge.label}
                                variant={badge.tone ?? 'default'}
                              >
                                {badge.label}
                              </Badge>
                            ))}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
