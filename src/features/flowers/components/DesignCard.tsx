import { Link } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import { Badge } from '@/shared/ui/Badge'
import { Card } from '@/shared/ui/Card'
import { formatKsh } from '@/shared/utils/currency'
import type { BouquetDesign } from '../types/design.types'
import type { Flower } from '../types/flower.types'

interface DesignCardProps {
  design: BouquetDesign
  product: Flower
}

/** One bouquet design, ordered as the bouquet it belongs to. */
export function DesignCard({ design, product }: DesignCardProps) {
  const { openQuickOrder } = useCart()
  const detailPath = `/flowers/${product.id}?design=${design.id}`

  return (
    <Card
      hoverable
      className="group flex h-full flex-col overflow-hidden border-neutral-200 p-0 dark:border-neutral-800"
    >
      <Link
        to={detailPath}
        className="relative block aspect-square w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800"
      >
        <img
          src={design.imageUrl}
          alt={design.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {!product.inStock && (
          <Badge variant="warning" className="absolute top-3 left-3">
            Sold out
          </Badge>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1">
          <h3 className="font-display text-xl leading-tight font-semibold text-neutral-900 dark:text-white">
            {design.nickname}
          </h3>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {product.name}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">
            {formatKsh(design.price)}
          </span>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() =>
              openQuickOrder({ flowerId: product.id, designId: design.id })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-neutral-950"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Order
          </button>
        </div>
      </div>
    </Card>
  )
}
