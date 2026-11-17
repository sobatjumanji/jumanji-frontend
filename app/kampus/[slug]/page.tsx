import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CampusDetail } from '@/features/campuses/components/campus-detail'
import { campuses, getCampus, getCampusNeighbours } from '@/features/campuses/data'

export function generateStaticParams() {
  return campuses.map((campus) => ({ slug: campus.slug }))
}

// Semua slug sudah diprerender lewat generateStaticParams. Navigasi boleh menunggu
// sebentar alih-alih menampilkan kerangka kosong.
export const instant = false

export async function generateMetadata({
  params,
}: PageProps<'/kampus/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const campus = getCampus(slug)
  if (!campus) {
    return { title: 'Kampus tidak ditemukan' }
  }
  return {
    title: `${campus.short} — ${campus.name}`,
    description: `Delegasi ${campus.short} di Jumanji 2027. ${campus.name}, ${campus.city}. Kenali booth, koordinator, dan informasi kampusnya.`,
  }
}

export default async function CampusPage({ params }: PageProps<'/kampus/[slug]'>) {
  const { slug } = await params
  const campus = getCampus(slug)

  if (!campus) {
    notFound()
  }

  return <CampusDetail campus={campus} neighbours={getCampusNeighbours(campus.slug)} />
}
