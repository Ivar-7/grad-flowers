import { getSiteOrigin } from '@/shared/config/site.config'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ReferralContext } from './referral.context'
import { normalizeReferralCode } from './referral.api'

const REFERRAL_STORAGE_KEY = 'grad_flowers_referrer_v1'

function readReferrerFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search)
  return normalizeReferralCode(
    params.get('ref') ?? params.get('hunter') ?? params.get('seller'),
  )
}

function getInitialReferrer(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const fromQuery = readReferrerFromUrl()
    if (fromQuery) {
      localStorage.setItem(REFERRAL_STORAGE_KEY, fromQuery)
      return fromQuery
    }
    return normalizeReferralCode(localStorage.getItem(REFERRAL_STORAGE_KEY))
  } catch {
    return null
  }
}

interface ReferralProviderProps {
  children: ReactNode
}

export function ReferralProvider({ children }: ReferralProviderProps) {
  const [referrer, setReferrerState] = useState<string | null>(
    getInitialReferrer,
  )

  const setReferrer = useCallback((code: string | null) => {
    const sanitized = normalizeReferralCode(code)
    setReferrerState(sanitized)
    if (typeof window !== 'undefined') {
      try {
        if (sanitized) {
          localStorage.setItem(REFERRAL_STORAGE_KEY, sanitized)
        } else {
          localStorage.removeItem(REFERRAL_STORAGE_KEY)
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [])

  const clearReferrer = useCallback(() => {
    setReferrer(null)
  }, [setReferrer])

  // Watch URL changes for ?ref=name
  useEffect(() => {
    if (typeof window === 'undefined') return
    const checkUrl = () => {
      const fromQuery = readReferrerFromUrl()
      if (fromQuery && fromQuery !== referrer) {
        setReferrer(fromQuery)
      }
    }
    window.addEventListener('popstate', checkUrl)
    return () => window.removeEventListener('popstate', checkUrl)
  }, [referrer, setReferrer])

  const buildReferralLink = useCallback((code: string, path = '/') => {
    const cleanCode = normalizeReferralCode(code) ?? 'hunter'
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    return `${getSiteOrigin()}${normalizedPath}?ref=${encodeURIComponent(cleanCode)}`
  }, [])

  return (
    <ReferralContext.Provider
      value={{
        referrer,
        setReferrer,
        clearReferrer,
        buildReferralLink,
      }}
    >
      {children}
    </ReferralContext.Provider>
  )
}
