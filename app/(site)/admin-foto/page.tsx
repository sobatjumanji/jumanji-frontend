import type { Metadata } from 'next'
import { campuses } from '@/features/campuses/data'
import { PhotoAdmin } from '@/features/photo-portal/admin/photo-admin'

export const metadata: Metadata = {
  title: 'Admin Foto',
  description: 'Ruang kerja internal untuk memantau unggahan foto Jumanji.',
  robots: { index: false, follow: false },
}

const campusScopes = campuses.map(({ slug, short, name }) => ({ slug, short, name }))

export default function AdminPhotoPage() {
  return <PhotoAdmin campuses={campusScopes} />
}
