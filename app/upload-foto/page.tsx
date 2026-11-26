import type { Metadata } from 'next'
import { PhotoPortal } from '@/features/photo-upload/photo-portal'

export const metadata: Metadata = {
  title: 'Unggah Foto',
  description: 'Portal foto delegasi kampus dan panitia Jumanji.',
  robots: { index: false, follow: false },
  referrer: 'same-origin',
}

export default function UploadPhotoPage() {
  return <PhotoPortal />
}
