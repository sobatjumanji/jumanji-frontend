import { campuses } from '@/features/campuses/data'

export const site = {
  name: 'Jumanji',
  edition: '2027',
  theme: 'Supernova',
  subtitle: 'Exploding Potential, Creating Impact',
  tagline: 'Raih Bintang, Taklukkan Tantangan!',
  school: 'MAN 1 Jember',
  eventDateISO: '2027-01-13T07:00:00+07:00',
  eventDateLabel: 'Rabu, 13 Januari 2027',
  eventDay: 'Rabu',
  eventDateDayMonthYear: '13 Januari 2027',
  eventDateShort: '13.01.2027',
  eventTimeLabel: '07.00 WIB — selesai',
  venue: 'Lapangan Basket MAN 1 Jember',
  city: 'Jember, Jawa Timur',
  campusCount: campuses.length,
  instagram: 'https://www.instagram.com/jumanji.3.0/',
  webinarWhatsApp: 'https://chat.whatsapp.com/DP643JR5RIfCmoQ0Qk38ub?s=qt&p=a&iam=2',
  email: null,
} as const

export const showCountdown = process.env.NEXT_PUBLIC_SHOW_COUNTDOWN === 'true'

export const navItems = [
  { href: '/#dokumentasi', label: 'Dokumentasi', section: 'dokumentasi' },
  { href: '/#rundown', label: 'Rundown', section: 'rundown' },
  { href: '/#faq', label: 'FAQ', section: 'faq' },
  { href: '/panitia', label: 'Panitia' },
  { href: '/merchandise', label: 'Merchandise' },
] as const
