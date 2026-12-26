import type { PhotoAdjust } from '@/features/photo-portal/photo-adjust'

export type CommitteeMember = {
  name: string
  role?: string
  badge?: 'Koordinator' | 'Pacil'
  portrait?: string
  photoAdjust?: PhotoAdjust | null
}

type CommitteeGroup = {
  name: string
  members: CommitteeMember[]
}

export const committee: CommitteeGroup[] = [
  {
    name: 'Panitia Inti',
    members: [
      { name: 'Khalyla Khansa Faizza Rachman', role: 'Ketua Panitia' },
      { name: 'Fakhri Ahmad Laqia', role: 'Wakil Ketua Panitia' },
      { name: 'Queen Fahriza Putri', role: 'Sekretaris' },
      { name: 'Rofid Zain Nazar', role: 'Sekretaris' },
      { name: 'Chintiya Pratiwi', role: 'Bendahara' },
      { name: 'Nadindra Nasywazura Ramadhani', role: 'Bendahara', badge: 'Pacil' },
    ],
  },
  {
    name: 'Sie Acara',
    members: [
      { name: 'Rofid Zain Nazar', badge: 'Koordinator' },
      { name: 'Aulia Mahira Yumna' },
      { name: 'Muhammad Ilfan Enggal Wijaya' },
      { name: 'Takasi Wildan Heavenly' },
      { name: 'Canaya Awahita Aykko' },
      { name: 'Azzam Rabbani Muhida', badge: 'Pacil' },
    ],
  },
  {
    name: 'Sie Humas',
    members: [
      { name: 'Ahmad Zainul Rafi', badge: 'Koordinator' },
      { name: 'Pratiwi Amanda Kurniasani' },
      { name: 'Zachary Al Farabi Hidayat' },
      { name: 'Nathania Malinda Dewi' },
      { name: 'Mohammad Ghailaan Nur Syahdan', badge: 'Pacil' },
    ],
  },
  {
    name: 'Sie PDD',
    members: [
      { name: 'Muhammad Alfito Raihanata', badge: 'Koordinator' },
      { name: 'Fahmela Endita Kirana' },
      { name: 'Ananda Nurisyifa Puspita' },
      { name: "Khalidah Novelina Khoirun Nisa'" },
      { name: 'Hilmiya Royya Khoirunnisa' },
      { name: 'Putri Callista Maharani' },
      { name: 'Vania Zalika Az-zahra' },
      { name: 'Nabila Saschia Hadiputri' },
      { name: 'S. Aisyah Rizqi Ramadhani' },
      { name: 'Quinsa Nainy Putri', badge: 'Pacil' },
    ],
  },
  {
    name: 'Sie Perlengkapan',
    members: [
      { name: 'Ahmad Dani Hamdan Fadloilur Rohim', badge: 'Koordinator' },
      { name: 'Divandra Andika Asari' },
      { name: 'Liliana Asyifau Nafisah Salim' },
      { name: 'Maulidia Ayusukma', badge: 'Pacil' },
      { name: 'M.Ghifari Java Al Mughni', badge: 'Pacil' },
    ],
  },
  {
    name: 'Koorlap',
    members: [
      { name: 'Abdullah Salman', badge: 'Koordinator' },
      { name: 'Carissa Fairuzzah' },
      { name: 'Alya Kirana Fahlevi' },
      { name: 'M. Fadhillah Sani' },
    ],
  },
  {
    name: 'Media IT',
    members: [
      { name: 'Ezar Iago Hermanto', badge: 'Koordinator' },
      { name: 'Ashraf Abdullah Achmad' },
    ],
  },
]
