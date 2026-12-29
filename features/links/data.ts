import { site } from '@/lib/site'

export type LinkIcon = 'merch' | 'instagram' | 'whatsapp' | 'home'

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
    href: '/merchandise',
    label: 'Merchandise',
    caption: `Pin dan cermin saku ${site.theme}`,
    icon: 'merch',
    featured: true,
  },
  {
    href: site.instagram,
    label: 'Instagram',
    caption: '@jumanji.3.0',
    icon: 'instagram',
    external: true,
  },
  {
    href: 'https://whatsapp.com/channel/0029Vb8mW3pISTkSBJq2ql1Q',
    label: 'Saluran Jumanji',
    caption: 'Saluran WhatsApp',
    icon: 'whatsapp',
    external: true,
  },
  {
    href: '/',
    label: 'Situs Resmi',
    caption: 'jumanji.id',
    icon: 'home',
  },
]
