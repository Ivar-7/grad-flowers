/** A plain JSON-like record an admin form edits before it is validated and saved. */
export type Draft = Record<string, unknown>

interface FieldBase {
  /** Property the field edits on its parent record. Image fields use `urlKey`/`altKey` instead. */
  key: string
  label: string
  help?: string
}

export interface TextFieldSpec extends FieldBase {
  kind: 'text'
  inputType?: 'text' | 'date' | 'time' | 'color'
  placeholder?: string
  maxLength?: number
}

export interface TextareaFieldSpec extends FieldBase {
  kind: 'textarea'
  rows?: number
  maxLength?: number
}

export interface NumberFieldSpec extends FieldBase {
  kind: 'number'
  min?: number
  max?: number
  step?: number
  suffix?: string
}

export interface BooleanFieldSpec extends FieldBase {
  kind: 'boolean'
}

export interface SelectFieldSpec extends FieldBase {
  kind: 'select'
  options: readonly { value: string; label: string }[]
}

/** A photo with its description. Lives either on the record itself or on an object under `key`. */
export interface ImageFieldSpec extends Omit<FieldBase, 'key'> {
  kind: 'image'
  /** Where the photo is stored in Cloud Storage, under `site/`. */
  folder: string
  /** Set when the url and description sit on an object under this key (e.g. `mainImage`). */
  key?: string
  urlKey?: string
  altKey?: string
  /** Allow leaving the photo empty. */
  optional?: boolean
}

export interface StringsFieldSpec extends FieldBase {
  kind: 'strings'
  itemLabel: string
  maxItems?: number
}

export interface ListFieldSpec extends FieldBase {
  kind: 'list'
  itemLabel: string
  fields: readonly FieldSpec[]
  newItem: () => Draft
  /** Heading for a collapsed item. */
  itemTitle?: (item: Draft) => string
  maxItems?: number
}

export interface GroupFieldSpec extends FieldBase {
  kind: 'group'
  fields: readonly FieldSpec[]
}

export type FieldSpec =
  | TextFieldSpec
  | TextareaFieldSpec
  | NumberFieldSpec
  | BooleanFieldSpec
  | SelectFieldSpec
  | ImageFieldSpec
  | StringsFieldSpec
  | ListFieldSpec
  | GroupFieldSpec
