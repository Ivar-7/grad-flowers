import { formatFlowerRange } from '@/features/flowers/api/flower-catalog'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import {
  useBrand,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import { Heart, MapPin, MessageCircle, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark } from './BrandMark'

export function Footer() {
  const currentYear = new Date().getFullYear()
  const brand = useBrand()
  const footer = useSiteContent('footer')
  const labels = useSiteContent('navigation')
  const { products } = useCatalog()

  return (
    <footer className="mt-auto border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2 space-y-3">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 text-neutral-900 dark:text-white font-bold text-lg"
            >
              <BrandMark
                className="h-8 w-8 shadow-sm"
                iconClassName="h-4 w-4"
              />
              <span>{brand.name}</span>
            </Link>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed">
              {footer.blurb}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 pt-2">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-rose-500" />
                {footer.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                {footer.trust}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white mb-3">
              {labels.footerMenuTitle}
            </h4>
            <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              {products.map((flower) => (
                <li key={flower.id}>
                  <Link
                    to={`/flowers/${flower.id}`}
                    className="transition-colors hover:text-rose-600 dark:hover:text-white"
                  >
                    {flower.name} · {formatFlowerRange(flower)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/build"
                  className="font-semibold transition-colors hover:text-rose-600 dark:hover:text-white"
                >
                  {labels.footerBuild}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white mb-3">
              {labels.footerSupportTitle}
            </h4>
            <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>
                <Link
                  to="/orders"
                  className="hover:text-rose-600 dark:hover:text-white transition-colors"
                >
                  {labels.footerOrders}
                </Link>
              </li>
              <li>
                <Link
                  to="/guide"
                  className="hover:text-rose-600 dark:hover:text-white transition-colors"
                >
                  {labels.footerGuide}
                </Link>
              </li>
              <li>
                <Link
                  to="/reviews"
                  className="hover:text-rose-600 dark:hover:text-white transition-colors"
                >
                  {labels.footerReviews}
                </Link>
              </li>
              <li>
                <a
                  href={brand.buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp {brand.whatsappDisplay}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-neutral-200/60 dark:border-neutral-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400 dark:text-neutral-500">
          <p>
            © {currentYear} {brand.name}. All rights reserved.
          </p>
          <p className="flex items-center gap-1">
            <span>Hand-tied with</span>
            <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
            <span>{footer.creditLine}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
