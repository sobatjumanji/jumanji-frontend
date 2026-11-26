import { Documentation } from '@/features/landing/components/documentation'
import { FaqSection } from '@/features/landing/components/faq-section'
import { Hero } from '@/features/landing/components/hero'
import { HomeMotion } from '@/features/landing/components/home-motion'
import { Rundown } from '@/features/landing/components/rundown'
import { Ticker } from '@/features/landing/components/ticker'
import { WebinarCta } from '@/features/landing/components/webinar-cta'

export default function HomePage() {
  return (
    <>
      <HomeMotion>
        <Hero />
        <WebinarCta />
        <Ticker />
      </HomeMotion>
      <Documentation />
      <Rundown />
      <FaqSection />
    </>
  )
}
