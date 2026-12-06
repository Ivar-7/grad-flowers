import { SEED_FLOWER_TYPES } from '../../../../../functions/admin/seed-data.mts'
import {
  deleteFlowerType,
  saveFlowerType,
  watchAllFlowerTypes,
} from '@/features/guide/api/guide.api'
import {
  FlowerTypeSchema,
  FRAGRANCE_LABELS,
  FRAGRANCES,
} from '@/features/guide/types/guide.schema'
import { useLiveList } from '@/shared/hooks/useLiveList'
import { formatKsh } from '@/shared/utils/currency'
import type { FieldSpec } from '../../types/admin.types'
import { CollectionManager, type ManagedItem } from '../CollectionManager'

const CONTEXT = { feature: 'admin', action: 'watchAllFlowerTypes' }

const FIELDS: FieldSpec[] = [
  { kind: 'text', key: 'name', label: 'Name', maxLength: 60 },
  {
    kind: 'text',
    key: 'scientificName',
    label: 'Scientific name (optional)',
    maxLength: 80,
  },
  { kind: 'text', key: 'tagline', label: 'One-line summary', maxLength: 140 },
  {
    kind: 'textarea',
    key: 'description',
    label: 'Description',
    rows: 5,
    maxLength: 1500,
  },
  { kind: 'text', key: 'meaning', label: 'What it symbolises', maxLength: 200 },
  {
    kind: 'strings',
    key: 'colours',
    label: 'Colours',
    itemLabel: 'Colour',
    maxItems: 12,
    help: 'Use plain names such as Red, Pink, White. The guide filters by these.',
  },
  {
    kind: 'strings',
    key: 'occasions',
    label: 'Great for',
    itemLabel: 'Occasion',
    maxItems: 8,
  },
  {
    kind: 'select',
    key: 'fragrance',
    label: 'Fragrance',
    options: FRAGRANCES.map((value) => ({
      value,
      label: FRAGRANCE_LABELS[value],
    })),
  },
  {
    kind: 'text',
    key: 'vaseLife',
    label: 'Vase life',
    placeholder: '7 to 10 days',
    maxLength: 40,
  },
  {
    kind: 'text',
    key: 'season',
    label: 'Season',
    placeholder: 'Year-round',
    maxLength: 60,
  },
  {
    kind: 'strings',
    key: 'careTips',
    label: 'Care tips',
    itemLabel: 'Tip',
    maxItems: 8,
  },
  {
    kind: 'number',
    key: 'pricePerStemKsh',
    label: 'Price per stem in a custom bouquet',
    min: 1,
    step: 5,
    suffix: 'KSh',
  },
  {
    kind: 'image',
    label: 'Photo',
    folder: 'guide',
    urlKey: 'imageUrl',
    altKey: 'imageAlt',
    optional: true,
  },
  {
    kind: 'boolean',
    key: 'inStock',
    label: 'In stock (customers cannot add it to a bouquet when off)',
  },
  {
    kind: 'boolean',
    key: 'active',
    label: 'Show in the guide and the builder',
  },
  {
    kind: 'number',
    key: 'order',
    label: 'Position in the list (smaller comes first)',
    min: 0,
  },
]

export function FlowerGuideManager() {
  const types = useLiveList(
    watchAllFlowerTypes,
    CONTEXT,
    'Could not load the flowers.',
  )

  return (
    <CollectionManager
      noun="flower"
      items={types.items as ManagedItem[]}
      isLoading={types.isLoading}
      error={types.error}
      onRetry={types.retry}
      fields={FIELDS}
      schema={FlowerTypeSchema}
      idSource="name"
      newItem={() => ({
        name: '',
        scientificName: '',
        tagline: '',
        description: '',
        meaning: '',
        colours: [],
        occasions: [],
        fragrance: 'none',
        vaseLife: '',
        season: '',
        careTips: [],
        pricePerStemKsh: 50,
        imageUrl: '',
        imageAlt: '',
        inStock: true,
        active: true,
        order: types.items.length + 1,
      })}
      summarize={(item) => ({
        title: String(item.name),
        subtitle: `${formatKsh(Number(item.pricePerStemKsh))} per stem`,
        imageUrl: String(item.imageUrl ?? ''),
        badges: [
          ...(item.active ? [] : [{ label: 'Hidden' }]),
          ...(item.inStock
            ? []
            : [{ label: 'Out of stock', tone: 'warning' as const }]),
        ],
      })}
      save={saveFlowerType}
      remove={deleteFlowerType}
      starterItems={SEED_FLOWER_TYPES}
    />
  )
}
