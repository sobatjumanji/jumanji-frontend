import type { Metadata } from 'next'
import { Suspense } from 'react'
import { OrderPage } from '@/features/merchandise/order-page'

export const metadata: Metadata = {
  title: 'Pesanan Merchandise',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function Page() {
  return <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-32 sm:pt-36">
    <Suspense fallback={<p role="status" className="paper p-6">Memuat pesanan…</p>}>
      <OrderPage />
    </Suspense>
  </div>
}
