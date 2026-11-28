type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type TelkomUniversityDossier = {
  summary: string
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const source = (label: string, href: string): Source => ({ label, href })

const telkomUniversityDossier: TelkomUniversityDossier = {
  summary:
    'Telkom University (Tel-U) adalah perguruan tinggi swasta di Bandung yang berawal dari Institut Teknologi Telkom, dan kini menjalankan program Telkom University National Campus (TUNC) yang menyatukan IT Telkom Jakarta (2023), IT Telkom Surabaya (2023), serta IT Telkom Purwokerto (2024) ke dalam satu entitas. Kampus utama Bandung di Terusan Buah Batu menjadi pusat Sigma Labs dan Bandung Techno Park, dengan fokus pada bidang telekomunikasi, informatika, rekayasa industri, ekonomi digital, komunikasi, dan industri kreatif.',
  note:
    'Daftar berikut mencakup program sarjana dan vokasi yang berpusat pada Kampus utama Bandung sesuai lokasi yang diwakili di daftar booth Jumanji. Program di Kampus Jakarta, Surabaya, dan Purwokerto dipisahkan pada grup tersendiri dengan label lokasi agar tidak tercampur dengan offerings Bandung. Program PJJ (Pembelajaran Jarak Jauh) dan kelas internasional tersedia pada sebagian prodi; cek kanal admisi resmi untuk jalur, kuota, dan biaya terbaru.',
  groups: [
    {
      faculty: 'Fakultas Teknik Elektro (Kampus Utama Bandung)',
      programs: [
        'S1 Teknik Telekomunikasi',
        'S1 Teknik Elektro',
        'S1 Teknik Komputer',
        'S1 Smart Science & Technology',
        'S1 Teknik Biomedis',
        'S1 Electrical Energy Engineering',
      ],
    },
    {
      faculty: 'Fakultas Rekayasa Industri (Kampus Utama Bandung)',
      programs: [
        'S1 Manajemen Rekayasa Industri',
        'S1 Teknik Industri',
        'S1 Digital Supply Chain',
        'S1 Sistem Informasi',
      ],
    },
    {
      faculty: 'Fakultas Informatika (Kampus Utama Bandung)',
      programs: [
        'S1 Informatika',
        'S1 Rekayasa Perangkat Lunak',
        'S1 Teknologi Informasi (Cyber Security & Digital Innovation)',
        'S1 Sains Data',
        'S1 PJJ Informatika',
      ],
    },
    {
      faculty: 'Fakultas Ekonomi dan Bisnis (Kampus Utama Bandung)',
      programs: [
        'S1 Manajemen',
        'S1 Akuntansi',
        'S1 Administrasi Bisnis',
        'S1 Digital Business',
        'S1 Manajemen Bisnis Telekomunikasi dan Informatika (MBTI)',
        'S1 Leisure Management',
      ],
    },
    {
      faculty: 'Fakultas Komunikasi dan Ilmu Sosial (Kampus Utama Bandung)',
      programs: [
        'S1 Ilmu Komunikasi',
        'S1 Digital Public Relation',
        'S1 Digital Content Broadcasting',
        'S1 Psikologi (Digital Psychology)',
        'S1 Digital Anthropology',
      ],
    },
    {
      faculty: 'Fakultas Industri Kreatif (Kampus Utama Bandung)',
      programs: [
        'S1 Desain Komunikasi Visual',
        'S1 Desain Produk dan Inovasi',
        'S1 Desain Interior',
        'S1 Kriya (Fashion and Textile Design)',
        'S1 Film dan Animasi',
        'S1 Artpreneurship',
      ],
    },
    {
      faculty: 'Fakultas Ilmu Terapan (Kampus Utama Bandung)',
      programs: [
        'D3 Teknologi Telekomunikasi',
        'D3 Teknik Informatika',
        'D3 Teknik Komputer',
        'D3 Sistem Informasi',
        'D3 Digital Accounting (Sistem Informasi Akuntansi)',
        'D3 Digital Marketing',
        'D3 Hospitality and Culinary Art',
        'S1 Terapan Digital Creative Multimedia (DCM)',
        'S1 Terapan Sistem Informasi Kota Cerdas (SIKC)',
      ],
    },
    {
      faculty: 'Fakultas Kedokteran (Kampus Utama Bandung)',
      programs: ['S1 Kedokteran'],
    },
    {
      faculty: 'Kampus Jakarta',
      programs: [
        'S1 Teknik Telekomunikasi',
        'S1 Sistem Informasi',
        'S1 Teknologi Informasi',
        'S1 Desain Komunikasi Visual',
        'S1 Informatika',
      ],
    },
    {
      faculty: 'Kampus Surabaya',
      programs: [
        'S1 Teknik Telekomunikasi',
        'S1 Teknik Elektro',
        'S1 Teknik Komputer',
        'S1 Teknik Industri',
        'S1 Sistem Informasi',
        'S1 Digital Supply Chain',
        'S1 Informatika',
        'S1 Teknologi Informasi',
        'S1 Rekayasa Perangkat Lunak',
        'S1 Sains Data',
        'S1 Digital Business',
      ],
    },
    {
      faculty: 'Kampus Purwokerto',
      programs: [
        'D3 Teknologi Telekomunikasi',
        'S1 Teknik Telekomunikasi',
        'S1 Teknik Elektro',
        'S1 Teknik Biomedis',
        'S1 Teknologi Pangan',
        'S1 Teknik Industri',
        'S1 Sistem Informasi',
        'S1 Teknik Logistik',
        'S1 Informatika',
        'S1 Rekayasa Perangkat Lunak',
        'S1 Sains Data',
        'S1 Digital Business',
        'S1 Desain Komunikasi Visual',
        'S1 Desain Produk',
      ],
    },
  ],
  sources: [
    source('Sejarah Telkom University', 'https://telkomuniversity.ac.id/sejarah-telkom-university/'),
    source('Daftar fakultas Tel-U', 'https://telkomuniversity.ac.id/fakultas/'),
    source('Daftar jurusan Tel-U per kampus', 'https://smb.telkomuniversity.ac.id/jurusan/'),
    source('Program Sarjana', 'https://smb.telkomuniversity.ac.id/sarjana/'),
    source('Program Diploma D3 dan S1 Terapan', 'https://smb.telkomuniversity.ac.id/diploma/'),
  ],
}

export default telkomUniversityDossier
