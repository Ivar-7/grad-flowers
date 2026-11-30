import { MotionConfig } from 'motion/react'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { useFlowers } from '@/features/flowers/state/useFlowers'
import { useUpcomingGraduations } from '../state/useUpcomingGraduations'
import { HeroSection } from '../components/HeroSection'
import { MenuSection } from '../components/MenuSection'
import { HowItWorksSection } from '../components/HowItWorksSection'
import { GraduationCalendar } from '../components/GraduationCalendar'
import { RibbonSection } from '../components/RibbonSection'
import { JokeSection } from '../components/JokeSection'
import { FaqSection } from '../components/FaqSection'
// import { MoreServices } from '../components/MoreServices'
import { OrderCta } from '../components/OrderCta'
import { CustomBouquetSection } from '../components/CustomBouquetSection'

export function HomePage() {
  const catalog = useFlowers()
  const graduations = useUpcomingGraduations()

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col">
        <HeroSection nextGraduation={graduations[0] ?? null} />
        <MenuSection
          flowers={catalog.flowers}
          isLoading={catalog.isLoading}
          error={catalog.error}
          onRetry={catalog.refetch}
        />
        <HowItWorksSection flowers={catalog.flowers} />
        <GraduationCalendar graduations={graduations} />
        {SITE_CONFIG.ribbonSelectionEnabled && <RibbonSection />}
        <JokeSection />
        <FaqSection />
        <CustomBouquetSection />
        {/* <MoreServices /> */}
        <OrderCta />
      </div>
    </MotionConfig>
  )
}

export default HomePage
