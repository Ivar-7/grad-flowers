import { PRODUCT_IDS } from '../../../../../functions/src/app/catalog'
import { SEED_DESIGNS } from '../../../../../functions/admin/seed-data.mts'
import { usePricing } from '@/features/content/state/useSiteContent'
import {
  deleteDesign,
  saveDesign,
  watchAllDesigns,
} from '@/features/flowers/api/designs.api'
import {
  DesignSchema,
  designPriceProblem,
} from '@/features/flowers/types/design.schema'
import { useLiveList } from '@/shared/hooks/useLiveList'
import { formatKsh } from '@/shared/utils/currency'
import { PRODUCT_LABELS } from '../../state/contentFields'
import type { FieldSpec } from '../../types/admin.types'
import { CollectionManager, type ManagedItem } from '../CollectionManager'

const CONTEXT = { feature: 'admin', action: 'watchAllDesigns' }

const FIELDS: FieldSpec[] = [
  {
    kind: 'select',
    key: 'category',
    label: 'Bouquet',
    help: 'A candy bouquet also shows the design of its plain bouquet, plus the candy surcharge.',
    options: PRODUCT_IDS.map((id) => ({
      value: id,
      label: PRODUCT_LABELS[id],
    })),
  },
  { kind: 'text', key: 'nickname', label: 'Design name', maxLength: 80 },
  {
    kind: 'number',
    key: 'price',
    label: 'Price',
    min: 1,
    step: 10,
    suffix: 'KSh',
    help: 'Must sit inside the bouquet’s price band (see Prices & fees).',
  },
  {
    kind: 'image',
    label: 'Photo',
    folder: 'designs',
    urlKey: 'imageUrl',
    altKey: 'imageAlt',
  },
  { kind: 'boolean', key: 'active', label: 'Show this design to customers' },
]

export function DesignsManager() {
  const { ranges } = usePricing()
  const designs = useLiveList(
    watchAllDesigns,
    CONTEXT,
    'Could not load designs.',
  )

  return (
    <CollectionManager
      noun="design"
      items={designs.items as ManagedItem[]}
      isLoading={designs.isLoading}
      error={designs.error}
      onRetry={designs.retry}
      fields={FIELDS}
      schema={DesignSchema}
      idSource="nickname"
      newItem={() => ({
        category: 'classic',
        nickname: '',
        price: ranges.classic.min,
        imageUrl: '',
        imageAlt: '',
        active: true,
      })}
      extraProblem={(draft) =>
        designPriceProblem(ranges, String(draft.category), Number(draft.price))
      }
      summarize={(item) => {
        const outOfBand =
          designPriceProblem(
            ranges,
            String(item.category),
            Number(item.price),
          ) !== null
        return {
          title: String(item.nickname),
          subtitle: `${PRODUCT_LABELS[item.category as keyof typeof PRODUCT_LABELS] ?? item.category} · ${formatKsh(Number(item.price))}`,
          imageUrl: String(item.imageUrl),
          badges: [
            ...(item.active ? [] : [{ label: 'Hidden' }]),
            ...(outOfBand
              ? [{ label: 'Price outside band', tone: 'warning' as const }]
              : []),
          ],
        }
      }}
      save={saveDesign}
      remove={deleteDesign}
      starterItems={SEED_DESIGNS}
    />
  )
}
