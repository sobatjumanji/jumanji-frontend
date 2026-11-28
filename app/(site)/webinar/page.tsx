import type { Metadata } from 'next'
import Link from 'next/link'
import { RegistrationForm } from '@/features/webinar/registration-form'

export const metadata: Metadata = {
  title: 'Pendaftaran Webinar Jumanji 3.0',
}

export default function WebinarPage() {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+3rem)] pb-16">
      <div className="mx-auto max-w-2xl">
        <Link href="/#webinar" className="btn btn-paper btn-sm">Kembali ke beranda</Link>
        <div className="paper mt-5 rounded-[28px] p-6 sm:p-9">
          <h1 className="font-display text-[clamp(2rem,6vw,3.5rem)] leading-none font-extrabold text-ink">
            Webinar Jumanji 3.0
          </h1>
          <RegistrationForm />
        </div>
      </div>
    </div>
  )
}
