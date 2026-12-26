import { site } from '@/lib/site'

export type LinkIcon = 'campus' | 'merch' | 'calendar' | 'info' | 'team' | 'instagram' | 'home'

export type LinkItem = {
  href: string
  label: string
  caption: string
  icon: LinkIcon
  external?: boolean
  featured?: boolean
}

export const links: LinkItem[] = [
  {
    href: '/kampus',
    label: 'Jelajahi Kampus',
    caption: `${site.campusCount} kampus siap kamu temui`,
    icon: 'campus',
    featured: true,
  },
  {
    href: '/merchandise',
    label: 'Merchandise',
    caption: `Pin dan cermin saku ${site.theme}`,
    icon: 'merch',
  },
  {
    href: '/#rundown',
    label: 'Rundown Acara',
    caption: `${site.eventDateLabel} · 07.00 WIB`,
    icon: 'calendar',
  },
  {
    href: '/#faq',
    label: 'Tanya Jawab',
    caption: 'Hal yang sering ditanyakan',
    icon: 'info',
  },
  {
    href: '/panitia',
    label: 'Panitia',
    caption: `Tim di balik ${site.name}`,
    icon: 'team',
  },
  {
    href: site.instagram,
    label: 'Instagram',
    caption: '@jumanji.3.0',
    icon: 'instagram',
    external: true,
  },
  {
    href: '/',
    label: 'Situs Resmi',
    caption: 'jumanji.id',
    icon: 'home',
  },
]
