import type { InputHTMLAttributes, MouseEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../utils/cn'

/** Shared styling for text inputs, selects and textareas. */
export const inputClass =
  'w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'

const labelClass =
  'mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300'

function openDatePicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker()
  } catch {
    // Browser does not support programmatic date picker opening
  }
}

interface FieldProps {
  label: string
  htmlFor?: string
  /** Control shown opposite the label, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode
  className?: string
  children: ReactNode
}

/** A label above any control. Pass `htmlFor` when the control is a form input. */
export function Field({
  label,
  htmlFor,
  labelAction,
  className,
  children,
}: FieldProps) {
  const Label = htmlFor ? 'label' : 'span'
  const labelElement = (
    <Label htmlFor={htmlFor} className={cn(labelClass, labelAction && 'mb-0')}>
      {label}
    </Label>
  )
  return (
    <div className={className}>
      {labelAction ? (
        <div className="mb-1.5 flex items-center justify-between">
          {labelElement}
          {labelAction}
        </div>
      ) : (
        labelElement
      )}
      {children}
    </div>
  )
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon
  iconClassName?: string
  /** Control pinned to the right edge of the input, e.g. a show/hide toggle. */
  trailing?: ReactNode
  wrapperClassName?: string
}

export function TextInput({
  icon: Icon,
  iconClassName,
  trailing,
  wrapperClassName,
  className,
  ...inputProps
}: TextInputProps) {
  const isDate = inputProps.type === 'date'
  return (
    <div className={cn('relative', wrapperClassName)}>
      {Icon && (
        <Icon
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400',
            iconClassName,
          )}
        />
      )}
      <input
        className={cn(
          inputClass,
          Icon && 'pl-10',
          trailing && 'pr-11',
          isDate && 'cursor-pointer dark:scheme-dark',
          className,
        )}
        onClick={isDate ? openDatePicker : undefined}
        {...inputProps}
      />
      {trailing && (
        <div className="absolute top-1/2 right-3.5 -translate-y-1/2">
          {trailing}
        </div>
      )}
    </div>
  )
}

export interface TextFieldProps extends TextInputProps {
  id: string
  label: string
  labelAction?: ReactNode
  fieldClassName?: string
}

/** Label + icon input in one, for the common case. */
export function TextField({
  id,
  label,
  labelAction,
  fieldClassName,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field
      label={label}
      htmlFor={id}
      labelAction={labelAction}
      className={fieldClassName}
    >
      <TextInput id={id} {...inputProps} />
    </Field>
  )
}
