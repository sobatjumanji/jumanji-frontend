import type { Metadata } from 'next'
import { MomenAdmin } from '@/features/momen/components/momen-admin'

export const metadata: Metadata = {
  title: 'Admin Momen',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function AdminMomenPage() {
  return <MomenAdmin />
}
