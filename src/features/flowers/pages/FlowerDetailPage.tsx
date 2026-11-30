import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { NotFoundPage } from '@/shared/ui/NotFoundPage'
import { fetchFlowerById } from '../api/flowers.api'
import { SEEDED_FLOWERS } from '../api/flower-catalog'
import { BouquetOrderForm } from '../components/BouquetOrderForm'
import type { Flower } from '../types/flower.types'

export function FlowerDetailPage() {
  const { id } = useParams()
  const seed = SEEDED_FLOWERS.find((flower) => flower.id === id)
  const [remoteFlower, setRemoteFlower] = useState<Flower | null>(null)

  useEffect(() => {
    if (!seed) return
    document.title = `${seed.name} Graduation Bouquet | ${SITE_CONFIG.brandName}`
    let active = true
    void fetchFlowerById(seed.id).then((flower) => {
      if (active) setRemoteFlower(flower)
    })
    return () => {
      active = false
      document.title = SITE_CONFIG.siteTitle
    }
  }, [seed])

  if (!seed) return <NotFoundPage />
  const flower = remoteFlower?.id === seed.id ? remoteFlower : seed

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/flowers"
        className="inline-block text-sm font-semibold text-rose-700 underline underline-offset-4 dark:text-rose-400"
      >
        All bouquets
      </Link>
      <BouquetOrderForm key={flower.id} flower={flower} />
    </div>
  )
}

export default FlowerDetailPage
