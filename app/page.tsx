import { Activity } from '@/features/landing/components/activity'
import { CampusSection } from '@/features/landing/components/campus-section'
import { Documentation } from '@/features/landing/components/documentation'
import { FaqSection } from '@/features/landing/components/faq-section'
import { Hero } from '@/features/landing/components/hero'
import { OrganizerCta } from '@/features/landing/components/organizer-cta'
import { Rundown } from '@/features/landing/components/rundown'
import { Ticker } from '@/features/landing/components/ticker'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <CampusSection />
      <Rundown />
      <Activity />
      <Documentation />
      <FaqSection />
      <OrganizerCta />
    </>
  )
}
