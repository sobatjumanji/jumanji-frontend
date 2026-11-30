import type { Metadata } from 'next'
import { MerchandiseAdmin } from '@/features/merchandise/admin/merchandise-admin'
import styles from './admin-chrome.module.css'

export const metadata: Metadata = {
  title: 'Admin Merchandise',
  description: 'Ruang kerja internal panitia merchandise Jumanji.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function AdminMerchandisePage() {
  return <div className={styles.workspace}><MerchandiseAdmin /></div>
}
