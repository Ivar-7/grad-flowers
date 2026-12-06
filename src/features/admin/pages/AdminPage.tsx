import { Link, useSearchParams } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { useAuth } from '@/features/auth/state/useAuth'
import { watchAllReviews } from '@/features/reviews/api/reviews.api'
import { useLiveList } from '@/shared/hooks/useLiveList'
import { LoadingState } from '@/shared/ui/LoadingState'
import { cn } from '@/shared/utils/cn'
import { BuilderOptionsManager } from '../components/managers/BuilderOptionsManager'
import { DesignsManager } from '../components/managers/DesignsManager'
import { FlowerGuideManager } from '../components/managers/FlowerGuideManager'
import { ProductsManager } from '../components/managers/ProductsManager'
import { ContentEditor } from '../components/ContentEditor'
import { ReviewsModeration } from '../components/ReviewsModeration'
import { SiteContentTab } from '../components/SiteContentTab'
import { usePageTitle } from '@/features/content/state/usePageTitle'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'content', label: 'Site text & photos' },
  { id: 'bouquets', label: 'Bouquets' },
  { id: 'designs', label: 'Designs' },
  { id: 'guide', label: 'Flower guide' },
  { id: 'builder', label: 'Builder wraps & extras' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'pricing', label: 'Prices & fees' },
] as const

type TabId = (typeof TABS)[number]['id']

const REVIEWS_CONTEXT = { feature: 'admin', action: 'watchAllReviews' }

function Overview({ onOpen }: { onOpen: (tab: TabId) => void }) {
  const reviews = useLiveList(
    watchAllReviews,
    REVIEWS_CONTEXT,
    'Could not load reviews.',
  )
  const pending = reviews.items.filter(
    (review) => review.status === 'pending',
  ).length

  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-neutral-700 dark:text-neutral-300">
        Everything customers see can be changed from here. Changes go live as
        soon as you save.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {TABS.filter((tab) => tab.id !== 'overview').map((tab) => (
          <li key={tab.id}>
            <button
              type="button"
              onClick={() => onOpen(tab.id)}
              className="w-full cursor-pointer rounded-2xl border border-neutral-200 p-5 text-left transition-colors hover:border-rose-400 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:border-neutral-800 dark:hover:border-rose-500"
            >
              <span className="font-semibold text-neutral-900 dark:text-white">
                {tab.label}
              </span>
              {tab.id === 'reviews' && pending > 0 && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  {pending} waiting
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Looking for orders and payouts? Open the{' '}
        <Link
          to="/staff"
          className="font-semibold text-rose-700 underline dark:text-rose-400"
        >
          staff dashboard
        </Link>
        .
      </p>
    </div>
  )
}

export function AdminPage() {
  usePageTitle('Admin')
  const { user, isLoading, isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const tab: TabId = TABS.find(({ id }) => id === requested)?.id ?? 'overview'

  if (isLoading)
    return <LoadingState message="Checking your access..." fullPage />

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <LockKeyhole className="size-10 text-neutral-400" aria-hidden="true" />
        <h1 className="font-display text-3xl font-semibold">Admins only</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {user
            ? 'This account does not have admin access.'
            : 'Sign in with an admin account to manage the site.'}
        </p>
        {!user && (
          <Link
            to="/auth?next=/admin"
            className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            Sign in
          </Link>
        )}
      </div>
    )
  }

  const open = (next: TabId) =>
    setSearchParams(next === 'overview' ? {} : { tab: next })

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        Admin
      </h1>

      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-6 flex flex-wrap gap-2 border-b border-neutral-200 pb-4 dark:border-neutral-800"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`admin-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="admin-panel"
            onClick={() => open(id)}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
              tab === id
                ? 'bg-rose-600 text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="admin-panel"
        aria-labelledby={`admin-tab-${tab}`}
        className="mt-8"
      >
        {tab === 'overview' && <Overview onOpen={open} />}
        {tab === 'content' && <SiteContentTab />}
        {tab === 'bouquets' && <ProductsManager />}
        {tab === 'designs' && <DesignsManager />}
        {tab === 'guide' && <FlowerGuideManager />}
        {tab === 'builder' && <BuilderOptionsManager />}
        {tab === 'reviews' && <ReviewsModeration />}
        {tab === 'pricing' && <ContentEditor sectionId="pricing" />}
      </div>
    </div>
  )
}
