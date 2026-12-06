import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { Trash2, Tag, QrCode, MessageSquare } from 'lucide-react'
import { MAX_ITEM_QUANTITY, type CartItem } from '../types/cart.types'
import { Badge } from '@/shared/ui/Badge'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import { formatKsh } from '@/shared/utils/currency'

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  return (
    <div className="flex gap-4 py-4 border-b border-neutral-100 dark:border-neutral-800/80">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800">
        <img
          src={item.imageUrl}
          alt={item.imageAlt ?? item.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                {item.name}
              </h4>
              {item.whatsInIt && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {item.whatsInIt}
                </p>
              )}
            </div>
            <span className="text-sm font-bold text-neutral-900 dark:text-white whitespace-nowrap">
              {formatKsh(item.totalPrice)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {SITE_CONFIG.ribbonSelectionEnabled && item.ribbonColor && (
              <Badge variant="purple" className="text-xs py-0 px-2 gap-1">
                <Tag className="h-2.5 w-2.5" />
                <span>{item.ribbonColor} Ribbon</span>
              </Badge>
            )}
            {item.graduandTag && (
              <span className="text-xs text-neutral-600 dark:text-neutral-400">
                {item.graduandTag}
              </span>
            )}
            {!item.designId && !item.custom && (
              <Link
                to={`/flowers/${item.flowerId}`}
                className="text-xs font-semibold text-rose-700 underline dark:text-rose-400"
              >
                Choose a design for this bouquet
              </Link>
            )}
            {item.qrMessageId && (
              <Badge variant="success" className="text-xs py-0 px-2 gap-1">
                <QrCode className="h-2.5 w-2.5" />
                <span>QR Message Attached</span>
              </Badge>
            )}
          </div>

          {item.cardMessage && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 italic line-clamp-1 flex items-center gap-1">
              <MessageSquare className="h-3 w-3 shrink-0" />
              <span>&ldquo;{item.cardMessage}&rdquo;</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <QuantityStepper
            value={item.quantity}
            min={0}
            max={MAX_ITEM_QUANTITY}
            onChange={(quantity) => onUpdateQuantity(item.id, quantity)}
          />

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name} from cart`}
            className="text-neutral-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
