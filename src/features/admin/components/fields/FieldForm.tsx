import { useId } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Field, inputClass } from '@/shared/ui/Field'
import { cn } from '@/shared/utils/cn'
import type { Draft, FieldSpec } from '../../types/admin.types'
import { ImageField } from './ImageField'

function asDraft(value: unknown): Draft {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Draft)
    : {}
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function Help({ text }: { text?: string }) {
  return text ? (
    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
      {text}
    </p>
  ) : null
}

interface FieldFormProps {
  fields: readonly FieldSpec[]
  value: Draft
  onChange: (next: Draft) => void
}

/** Renders a record's editable fields from a declarative spec. */
export function FieldForm({ fields, value, onChange }: FieldFormProps) {
  const prefix = useId()
  return (
    <div className="space-y-4">
      {fields.map((spec, index) => (
        <FieldControl
          key={`${spec.kind}-${'key' in spec ? spec.key : ''}-${index}`}
          id={`${prefix}-${index}`}
          spec={spec}
          value={value}
          onChange={onChange}
        />
      ))}
    </div>
  )
}

interface FieldControlProps {
  id: string
  spec: FieldSpec
  value: Draft
  onChange: (next: Draft) => void
}

function FieldControl({ id, spec, value, onChange }: FieldControlProps) {
  const set = (key: string, next: unknown) =>
    onChange({ ...value, [key]: next })

  switch (spec.kind) {
    case 'text': {
      const text = asText(value[spec.key])
      return (
        <Field label={spec.label} htmlFor={id}>
          <div className="flex items-center gap-2">
            <input
              id={id}
              type={spec.inputType ?? 'text'}
              value={text}
              maxLength={spec.maxLength}
              placeholder={spec.placeholder}
              onChange={(event) => set(spec.key, event.target.value)}
              className={cn(
                inputClass,
                spec.inputType === 'color' && 'h-10 w-16 cursor-pointer p-1',
                spec.inputType === 'date' && 'dark:scheme-dark',
              )}
            />
            {spec.inputType === 'color' && (
              <span className="text-xs text-neutral-500 tabular-nums">
                {text}
              </span>
            )}
          </div>
          <Help text={spec.help} />
        </Field>
      )
    }

    case 'textarea':
      return (
        <Field label={spec.label} htmlFor={id}>
          <textarea
            id={id}
            rows={spec.rows ?? 3}
            maxLength={spec.maxLength}
            value={asText(value[spec.key])}
            onChange={(event) => set(spec.key, event.target.value)}
            className={inputClass}
          />
          <Help text={spec.help} />
        </Field>
      )

    case 'number': {
      const current = value[spec.key]
      return (
        <Field label={spec.label} htmlFor={id}>
          <div className="flex items-center gap-2">
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={spec.min}
              max={spec.max}
              step={spec.step ?? 1}
              value={typeof current === 'number' ? current : ''}
              onChange={(event) =>
                set(
                  spec.key,
                  event.target.value === ''
                    ? undefined
                    : Number(event.target.value),
                )
              }
              className={inputClass}
            />
            {spec.suffix && (
              <span className="text-xs whitespace-nowrap text-neutral-500">
                {spec.suffix}
              </span>
            )}
          </div>
          <Help text={spec.help} />
        </Field>
      )
    }

    case 'boolean':
      return (
        <div>
          <label
            htmlFor={id}
            className="flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200"
          >
            <input
              id={id}
              type="checkbox"
              checked={value[spec.key] === true}
              onChange={(event) => set(spec.key, event.target.checked)}
              className="size-4 cursor-pointer rounded border-neutral-300 accent-rose-600"
            />
            {spec.label}
          </label>
          <Help text={spec.help} />
        </div>
      )

    case 'select':
      return (
        <Field label={spec.label} htmlFor={id}>
          <select
            id={id}
            value={asText(value[spec.key])}
            onChange={(event) => set(spec.key, event.target.value)}
            className={inputClass}
          >
            {!spec.options.some(
              (option) => option.value === value[spec.key],
            ) && <option value="">Choose…</option>}
            {spec.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Help text={spec.help} />
        </Field>
      )

    case 'image': {
      const urlKey = spec.urlKey ?? 'url'
      const altKey = spec.altKey ?? 'alt'
      const holder = spec.key ? asDraft(value[spec.key]) : value
      const update = (next: { url: string; alt: string }) => {
        const updated = { ...holder, [urlKey]: next.url, [altKey]: next.alt }
        onChange(spec.key ? { ...value, [spec.key]: updated } : updated)
      }
      return (
        <ImageField
          label={spec.label}
          folder={spec.folder}
          optional={spec.optional}
          url={asText(holder[urlKey])}
          alt={asText(holder[altKey])}
          onChange={update}
        />
      )
    }

    case 'strings': {
      const items = asArray(value[spec.key]).map(asText)
      const replace = (next: string[]) => set(spec.key, next)
      return (
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {spec.label}
          </legend>
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                aria-label={`${spec.itemLabel} ${index + 1}`}
                value={item}
                onChange={(event) =>
                  replace(
                    items.map((existing, position) =>
                      position === index ? event.target.value : existing,
                    ),
                  )
                }
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  replace(items.filter((_, position) => position !== index))
                }
                aria-label={`Remove ${spec.itemLabel.toLowerCase()} ${index + 1}`}
                className="cursor-pointer rounded-lg p-2 text-neutral-500 hover:text-red-600"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          {(spec.maxItems === undefined || items.length < spec.maxItems) && (
            <button
              type="button"
              onClick={() => replace([...items, ''])}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline dark:text-rose-400"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add {spec.itemLabel.toLowerCase()}
            </button>
          )}
          <Help text={spec.help} />
        </fieldset>
      )
    }

    case 'list': {
      const items = asArray(value[spec.key]).map(asDraft)
      const replace = (next: Draft[]) => set(spec.key, next)
      const move = (from: number, to: number) => {
        if (to < 0 || to >= items.length) return
        const next = [...items]
        const [moved] = next.splice(from, 1)
        next.splice(to, 0, moved!)
        replace(next)
      }
      return (
        <fieldset className="space-y-3">
          <legend className="mb-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {spec.label} ({items.length})
          </legend>
          <Help text={spec.help} />
          {items.map((item, index) => (
            <details
              key={index}
              open={items.length <= 3}
              className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
            >
              <summary className="cursor-pointer text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                {spec.itemTitle?.(item) || `${spec.itemLabel} ${index + 1}`}
              </summary>
              <div className="mt-3 space-y-4">
                <FieldForm
                  fields={spec.fields}
                  value={item}
                  onChange={(next) =>
                    replace(
                      items.map((existing, position) =>
                        position === index ? next : existing,
                      ),
                    )
                  }
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, index - 1)}
                    disabled={index === 0}
                    aria-label={`Move ${spec.itemLabel.toLowerCase()} ${index + 1} up`}
                    className="cursor-pointer rounded-lg p-2 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 dark:hover:text-white"
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, index + 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move ${spec.itemLabel.toLowerCase()} ${index + 1} down`}
                    className="cursor-pointer rounded-lg p-2 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 dark:hover:text-white"
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      replace(items.filter((_, position) => position !== index))
                    }
                    className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-neutral-600 hover:text-red-600 dark:text-neutral-400"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </details>
          ))}
          {(spec.maxItems === undefined || items.length < spec.maxItems) && (
            <button
              type="button"
              onClick={() => replace([...items, spec.newItem()])}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline dark:text-rose-400"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add {spec.itemLabel.toLowerCase()}
            </button>
          )}
        </fieldset>
      )
    }

    case 'group': {
      const nested = asDraft(value[spec.key])
      return (
        <fieldset className="space-y-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <legend className="px-1 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            {spec.label}
          </legend>
          <Help text={spec.help} />
          <FieldForm
            fields={spec.fields}
            value={nested}
            onChange={(next) => set(spec.key, next)}
          />
        </fieldset>
      )
    }
  }
}
