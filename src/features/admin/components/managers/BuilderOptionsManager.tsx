import { SEED_BOUQUET_OPTIONS } from '../../../../../functions/admin/seed-data.mts'
import {
  deleteBouquetOption,
  saveBouquetOption,
  watchAllBouquetOptions,
} from '@/features/builder/api/builder.api'
import { BouquetOptionSchema } from '@/features/builder/types/builder.schema'
import { useLiveList } from '@/shared/hooks/useLiveList'
import { formatKsh } from '@/shared/utils/currency'
import type { FieldSpec } from '../../types/admin.types'
import { CollectionManager, type ManagedItem } from '../CollectionManager'

const CONTEXT = { feature: 'admin', action: 'watchAllBouquetOptions' }

const FIELDS: FieldSpec[] = [
  {
    kind: 'select',
    key: 'kind',
    label: 'Type',
    options: [
      { value: 'wrap', label: 'Wrap (customers choose one)' },
      { value: 'extra', label: 'Extra (customers can add several)' },
    ],
  },
  { kind: 'text', key: 'name', label: 'Name', maxLength: 60 },
  {
    kind: 'textarea',
    key: 'description',
    label: 'Description',
    rows: 2,
    maxLength: 200,
  },
  {
    kind: 'number',
    key: 'priceKsh',
    label: 'Price',
    min: 0,
    step: 10,
    suffix: 'KSh',
    help: 'Use 0 for a wrap that is included.',
  },
  {
    kind: 'boolean',
    key: 'unlocksQr',
    label: 'Lets the customer record a QR voice or video message',
  },
  {
    kind: 'image',
    label: 'Photo',
    folder: 'builder',
    urlKey: 'imageUrl',
    altKey: 'imageAlt',
    optional: true,
  },
  { kind: 'boolean', key: 'active', label: 'Show in the builder' },
  {
    kind: 'number',
    key: 'order',
    label: 'Position in the list (smaller comes first)',
    min: 0,
  },
]

export function BuilderOptionsManager() {
  const options = useLiveList(
    watchAllBouquetOptions,
    CONTEXT,
    'Could not load the wraps and extras.',
  )

  return (
    <CollectionManager
      noun="option"
      items={options.items as ManagedItem[]}
      isLoading={options.isLoading}
      error={options.error}
      onRetry={options.retry}
      fields={FIELDS}
      schema={BouquetOptionSchema}
      idSource="name"
      newItem={() => ({
        kind: 'extra',
        name: '',
        description: '',
        priceKsh: 100,
        unlocksQr: false,
        imageUrl: '',
        imageAlt: '',
        active: true,
        order: options.items.length + 1,
      })}
      summarize={(item) => ({
        title: String(item.name),
        subtitle: `${item.kind === 'wrap' ? 'Wrap' : 'Extra'} · ${Number(item.priceKsh) === 0 ? 'Included' : formatKsh(Number(item.priceKsh))}`,
        imageUrl: String(item.imageUrl ?? ''),
        badges: item.active ? [] : [{ label: 'Hidden' }],
      })}
      save={saveBouquetOption}
      remove={deleteBouquetOption}
      starterItems={SEED_BOUQUET_OPTIONS}
    />
  )
}
