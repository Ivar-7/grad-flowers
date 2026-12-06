import { Link, useParams, useSearchParams } from 'react-router-dom'
import { NotFoundPage } from '@/shared/ui/NotFoundPage'
import { ProductReviews } from '@/features/reviews/components/ProductReviews'
import { BouquetOrderForm } from '../components/BouquetOrderForm'
import { useCatalog } from '../state/useCatalog'
import { usePageTitle } from '@/features/content/state/usePageTitle'

export function FlowerDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { products } = useCatalog()
  const flower = products.find((product) => product.id === id)
  const flowerName = flower?.name

  usePageTitle(flowerName ? `${flowerName} Graduation Bouquet` : undefined)

  if (!flower) return <NotFoundPage />

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/flowers"
        className="inline-block text-sm font-semibold text-rose-700 underline underline-offset-4 dark:text-rose-400"
      >
        All bouquets
      </Link>
      <BouquetOrderForm
        key={flower.id}
        flower={flower}
        initialDesignId={searchParams.get('design') ?? undefined}
      />
      <ProductReviews productId={flower.id} />
    </div>
  )
}
