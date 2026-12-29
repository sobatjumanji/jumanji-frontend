import type { Metadata } from 'next'
import { CameraStudio } from '@/features/momen/components/camera-studio'

export const metadata: Metadata = {
  title: 'Kamera Momen',
  robots: { index: false, follow: false },
}

export default function MomenKameraPage() {
  return <CameraStudio />
}
