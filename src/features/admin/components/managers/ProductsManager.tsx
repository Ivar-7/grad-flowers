import { SEEDED_FLOWERS } from '@/features/flowers/api/flower-catalog'
import { resetProduct, saveProduct } from '@/features/flowers/api/flowers.api'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { ProductOverridesSchema } from '@/features/flowers/types/flower.schema'
import { formatFlowerRange } from '@/features/flowers/api/flower-catalog'
import type { FieldSpec } from '../../types/admin.types'
import { CollectionManager, type ManagedItem } from '../CollectionManager'

const FIELDS: FieldSpec[] = [
  { kind: 'text', key: 'name', label: 'Name' },
  { kind: 'text', key: 'whatsInIt', label: 'What’s in it (one line)' },
  { kind: 'textarea', key: 'description', label: 'Description', rows: 4 },
  {
    kind: 'image',
    label: 'Photo',
    folder: 'flowers',
    urlKey: 'imageUrl',
    altKey: 'imageAlt',
  },
  { kind: 'boolean', key: 'isFeatured', label: 'Feature this bouquet' },
  {
    kind: 'boolean',
    key: 'inStock',
    label: 'In stock',
    help: 'Turn off to show “Sold out” and stop orders. Its price band is edited under Prices & fees.',
  },
]

/** The seven official bouquets. Their structure is fixed; the copy, photo and stock are editable. */
export function ProductsManager() {
  const catalog = useCatalog()
  const items: ManagedItem[] = catalog.products.map((product) => ({
    id: product.id,
    name: product.name,
    whatsInIt: product.whatsInIt,
    description: product.description,
    imageUrl: product.imageUrl,
    imageAlt: product.imageAlt ?? '',
    isFeatured: product.isFeatured,
    inStock: product.inStock,
  }))
  const originals = new Map(SEEDED_FLOWERS.map((flower) => [flower.id, flower]))

  return (
    <CollectionManager
      noun="bouquet"
      items={items}
      isLoading={catalog.isLoading}
      error={catalog.error}
      onRetry={catalog.retry}
      fields={FIELDS}
      schema={ProductOverridesSchema}
      summarize={(item) => {
        const product = catalog.products.find(({ id }) => id === item.id)
        return {
          title: String(item.name),
          subtitle: product ? formatFlowerRange(product) : undefined,
          imageUrl: String(item.imageUrl),
          badges: [
            ...(item.inStock
              ? []
              : [{ label: 'Sold out', tone: 'warning' as const }]),
            ...(originals.get(item.id)?.name !== item.name
              ? [{ label: 'Edited' }]
              : []),
          ],
        }
      }}
      save={(value) => saveProduct(value.id, value)}
      remove={resetProduct}
      removeLabel="Reset to original"
    />
  )
}
