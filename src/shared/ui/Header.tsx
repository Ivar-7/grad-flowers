import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  ShoppingBag,
  Package,
  Menu,
  X,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '@/features/auth/state/useAuth'
import { useCart } from '@/features/cart/state/useCart'
import { useReferral } from '@/shared/referral/useReferral'
import {
  useBrand,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import type { SectionData } from '@/features/content/types/content.schema'
import { ThemeToggle } from '../theme/ThemeToggle'
import { cn } from '../utils/cn'
import { BrandMark } from './BrandMark'

interface NavItem {
  to: string
  label: string
  /** Longer label for the mobile menu, where there is room for it. */
  mobileLabel?: string
  icon?: LucideIcon
  end?: boolean
}

function buildNavItems(labels: SectionData<'navigation'>): NavItem[] {
  return [
    { to: '/', label: labels.home, end: true },
    { to: '/flowers', label: labels.bouquets },
    { to: '/build', label: labels.build },
    { to: '/guide', label: labels.guide },
    { to: '/reviews', label: labels.reviews },
    {
      to: '/orders',
      label: labels.orders,
      mobileLabel: labels.ordersMobile,
      icon: Package,
    },
  ]
}

export function Header() {
  const { user, isAuthenticated, isAdmin, isStaffOrAdmin } = useAuth()
  const { itemCount, openDrawer, openQuickOrder } = useCart()
  const { referrer } = useReferral()
  const brand = useBrand()
  const labels = useSiteContent('navigation')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'whitespace-nowrap text-sm font-medium transition-colors px-3 py-1.5 rounded-lg',
      isActive
        ? 'text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-950/40 font-semibold'
        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800',
    )

  const baseNavItems = buildNavItems(labels)
  const navItems: readonly NavItem[] = isAdmin
    ? [...baseNavItems, { to: '/admin', label: 'Admin', icon: Settings }]
    : isStaffOrAdmin
      ? [...baseNavItems, { to: '/staff', label: 'Staff', icon: Users }]
      : baseNavItems

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'Graduate'

  const referrerBadge = referrer ? (
    <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
      Hunter: @{referrer}
    </span>
  ) : null

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="group flex items-center gap-2.5 whitespace-nowrap text-neutral-900 dark:text-white font-bold text-lg tracking-tight"
          >
            <BrandMark
              className="relative h-9 w-9 shadow-md transition-transform duration-200 group-hover:scale-105"
              iconClassName="h-5 w-5"
            />
            <span className="flex items-center gap-1">
              <span>{brand.name}</span>
              <span className="hidden sm:inline text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                {brand.badge}
              </span>
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>
                {Icon ? (
                  <span className="flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </span>
                ) : (
                  label
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">{referrerBadge}</div>
          <button
            type="button"
            onClick={() => openQuickOrder()}
            className="hidden sm:inline-flex items-center rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            {labels.orderButton}
          </button>

          {/* Cart Trigger Button */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open bouquet basket (${itemCount} items)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white shadow-xs">
                {itemCount}
              </span>
            )}
          </button>

          {/* Customers never need an account, but staff and admins sign in here. */}
          {!isAuthenticated && (
            <NavLink
              to="/auth"
              className="inline-flex items-center rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              {labels.signIn}
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink
              to="/auth"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors border-rose-200 bg-rose-50/60 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60',
                  isActive && 'ring-2 ring-rose-500/30',
                )
              }
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                  {displayName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="hidden 2xl:inline max-w-28 truncate">
                {displayName}
              </span>
            </NavLink>
          )}

          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              isMobileMenuOpen ? 'Close navigation' : 'Open navigation'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 xl:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="border-t border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950 xl:hidden overflow-hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {referrerBadge && (
                <div className="px-3 pb-1 sm:hidden">{referrerBadge}</div>
              )}
              {navItems.map(({ to, label, mobileLabel, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  {mobileLabel ?? label}
                </NavLink>
              ))}
              {!isAuthenticated && (
                <NavLink
                  to="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  {labels.signIn}
                </NavLink>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
