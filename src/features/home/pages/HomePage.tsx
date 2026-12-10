import { MotionConfig } from 'motion/react'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { useUpcomingGraduations } from '../state/useUpcomingGraduations'
import { HeroSection } from '../components/HeroSection'
import { MenuSection } from '../components/MenuSection'
import { HowItWorksSection } from '../components/HowItWorksSection'
import { GraduationCalendar } from '../components/GraduationCalendar'
import { GraduationTicket } from '../components/GraduationTicket'
import { RibbonSection } from '../components/RibbonSection'
import { JokeSection } from '../components/JokeSection'
import { FaqSection } from '../components/FaqSection'
import { OrderCta } from '../components/OrderCta'
import { BuilderPromoSection } from '../components/BuilderPromoSection'
import { ReviewsSection } from '@/features/reviews/components/ReviewsSection'
import { GuideTeaser } from '@/features/guide/components/GuideTeaser'

export function HomePage() {
  const catalog = useCatalog()
  const graduations = useUpcomingGraduations()
  const nextGraduation = graduations[0]

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col">
        <HeroSection />
        <MenuSection />
        {nextGraduation && (
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <GraduationTicket graduation={nextGraduation} />
          </div>
        )}
        <HowItWorksSection flowers={catalog.products} />
        <GraduationCalendar graduations={graduations} />
        <GuideTeaser />
        {SITE_CONFIG.ribbonSelectionEnabled && <RibbonSection />}
        <ReviewsSection />
        <JokeSection />
        <FaqSection />
        <BuilderPromoSection />
        <OrderCta />
      </div>
    </MotionConfig>
  )
}
