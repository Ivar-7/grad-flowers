import { ReferralContext } from './referral.context'
import type { ReferralContextValue } from './referral.types'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'

export function useReferral(): ReferralContextValue {
  return useRequiredContext(ReferralContext, 'useReferral', 'ReferralProvider')
}
