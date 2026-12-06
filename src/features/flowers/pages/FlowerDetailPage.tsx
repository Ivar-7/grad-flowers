import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useBrand } from '@/features/content/state/useSiteContent'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { NotFoundPage } from '@/shared/ui/NotFoundPage'
import { ProductReviews } from '@/features/reviews/components/ProductReviews'
import { BouquetOrderForm } from '../components/BouquetOrderForm'
import { useCatalog } from '../state/useCatalog'

export function FlowerDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { products } = useCatalog()
  const brand = useBrand()
  const flower = products.find((product) => product.id === id)
  const flowerName = flower?.name

  useEffect(() => {
    if (!flowerName) return
    document.title = `${flowerName} Graduation Bouquet | ${brand.name}`
    return () => {
      document.title = SITE_CONFIG.siteTitle
    }
  }, [flowerName, brand.name])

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
