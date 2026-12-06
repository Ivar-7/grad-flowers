import { useEffect } from 'react'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { useBrand, useSiteContent } from './useSiteContent'

/** Sets the browser-tab title to "Page | Brand" while the page is on screen. */
export function usePageTitle(page: string | undefined): void {
  const { name } = useBrand()
  useEffect(() => {
    if (!page) return
    document.title = `${page} | ${name}`
    return () => {
      document.title = SITE_CONFIG.siteTitle
    }
  }, [page, name])
}

/** Same, using the admin-editable menu name of the page. */
export function useNavPageTitle(
  key: 'bouquets' | 'build' | 'guide' | 'reviews' | 'orders',
): void {
  usePageTitle(useSiteContent('navigation')[key])
}
