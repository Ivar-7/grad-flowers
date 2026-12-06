import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { QrCode, Candy, Zap } from 'lucide-react'
import type { Flower } from '../types/flower.types'
import { formatFlowerRange, getFlowerImageAlt } from '../api/flower-catalog'
import { useCatalog } from '../state/useCatalog'
import { useCart } from '@/features/cart/state/useCart'
import { Badge } from '@/shared/ui/Badge'
import { Card } from '@/shared/ui/Card'
import { SwitchTrack } from '@/shared/ui/ToggleSwitch'
import { formatKsh } from '@/shared/utils/currency'

interface FlowerCardProps {
  flower: Flower
}

export function FlowerCard({ flower }: FlowerCardProps) {
  const { openQuickOrder } = useCart()
  const { products } = useCatalog()
  const [candyUpgradeOn, setCandyUpgradeOn] = useState(false)

  // If this flower has a candy upgrade target (e.g. Mini -> Mini Candy, Classic -> Classic Candy)
  const upgradeTarget = flower.candyUpgradeTargetId
    ? (products.find((f) => f.id === flower.candyUpgradeTargetId) ?? null)
    : null

  const activeFlower = candyUpgradeOn && upgradeTarget ? upgradeTarget : flower

  const handleBuyIn60s = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openQuickOrder({ flowerId: activeFlower.id })
  }

  return (
    <Card
      hoverable
      className="group flex flex-col h-full overflow-hidden p-0 border-neutral-200 dark:border-neutral-800"
    >
      <Link
        to={`/flowers/${activeFlower.id}`}
        className="block relative aspect-4/3 w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800"
      >
        <img
          src={activeFlower.imageUrl}
          alt={getFlowerImageAlt(activeFlower)}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {!activeFlower.inStock && (
            <Badge variant="warning" className="font-bold text-xs">
              Sold out
            </Badge>
          )}
          {activeFlower.includesQrCard && (
            <Badge
              variant="default"
              className="bg-neutral-900/80 text-white border-white/20 backdrop-blur-md gap-1 text-xs"
            >
              <QrCode className="h-3 w-3 text-amber-300" />
              <span>QR Voice/Video Card</span>
            </Badge>
          )}
          {activeFlower.hasCandy && (
            <Badge
              variant="warning"
              className="bg-amber-500 text-neutral-950 dark:bg-amber-500 dark:text-neutral-950 font-bold gap-1 text-xs"
            >
              <Candy className="h-3 w-3" />
              <span>Candy Combo</span>
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/flowers/${activeFlower.id}`}>
            <h3 className="font-display text-2xl leading-tight font-semibold text-neutral-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
              {activeFlower.name}
            </h3>
          </Link>
          <span className="shrink-0 text-sm font-extrabold text-rose-600 dark:text-rose-400">
            {formatFlowerRange(activeFlower)}
          </span>
        </div>

        <div className="mt-1.5 flex-1">
          <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-3">
            {activeFlower.whatsInIt}
          </p>
        </div>

        {/* Interactive Candy Upgrade Toggle for Mini & Classic */}
        {upgradeTarget && (
          <div className="mt-3 pt-3 border-t border-dashed border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              aria-pressed={candyUpgradeOn}
              onClick={() => setCandyUpgradeOn((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                candyUpgradeOn
                  ? 'border-amber-500 bg-amber-50/90 text-amber-950 dark:bg-amber-950/40 dark:border-amber-500/70 dark:text-amber-200 font-semibold'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300 hover:border-amber-400'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Candy className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>
                  {candyUpgradeOn
                    ? `Upgraded to ${upgradeTarget.name} (${formatFlowerRange(upgradeTarget)})`
                    : `Add ${upgradeTarget.name} (+${formatKsh(flower.candyUpgradePriceDiff ?? 0)})`}
                </span>
              </span>
              <SwitchTrack checked={candyUpgradeOn} size="sm" />
            </button>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleBuyIn60s}
            disabled={!activeFlower.inStock}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Buy in 60s</span>
          </motion.button>

          <Link
            to={`/flowers/${activeFlower.id}`}
            className="inline-flex items-center px-2 py-2 rounded-xl text-xs font-semibold text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 dark:text-neutral-400 dark:decoration-neutral-700 dark:hover:text-white transition-colors"
            aria-label={`Choose a ${activeFlower.name} design`}
          >
            Choose a design
          </Link>
        </div>
      </div>
    </Card>
  )
}
