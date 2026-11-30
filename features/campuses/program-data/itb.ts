export type ItbProgramGroup = {
  faculty: string
  programs: string[]
}

export type ItbSource = {
  label: string
  href: string
}

export type ItbProgramData = {
  note: string
  groups: ItbProgramGroup[]
  sources: ItbSource[]
}

const data: ItbProgramData = {
  note:
    'Jelajahi program S1 berdasarkan fakultas atau sekolah. Pada sebagian jalur, pemilihan prodi dilakukan setelah diterima.',
  groups: [
    {
      faculty: 'Fakultas Ilmu dan Teknologi Kebumian (FITB)',
      programs: [
        'S1 Meteorologi',
        'S1 Oseanografi',
        'S1 Teknik Geodesi dan Geomatika',
        'S1 Teknik Geologi',
      ],
    },
    {
      faculty: 'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)',
      programs: [
        'S1 Aktuaria',
        'S1 Astronomi',
        'S1 Fisika',
        'S1 Kimia',
        'S1 Matematika',
      ],
    },
    {
      faculty: 'Fakultas Seni Rupa dan Desain (FSRD)',
      programs: [
        'S1 Desain Interior',
        'S1 Desain Komunikasi Visual',
        'S1 Desain Produk',
        'S1 Kriya',
        'S1 Seni Rupa',
      ],
    },
    {
      faculty: 'Fakultas Teknik Mesin dan Dirgantara (FTMD)',
      programs: ['S1 Teknik Dirgantara', 'S1 Teknik Material', 'S1 Teknik Mesin'],
    },
    {
      faculty: 'Fakultas Teknik Pertambangan dan Perminyakan (FTTM)',
      programs: [
        'S1 Teknik Geofisika',
        'S1 Teknik Metalurgi',
        'S1 Teknik Perminyakan',
        'S1 Teknik Pertambangan',
      ],
    },
    {
      faculty: 'Fakultas Teknik Sipil dan Lingkungan (FTSL)',
      programs: [
        'S1 Rekayasa Infrastruktur Lingkungan',
        'S1 Teknik dan Pengelolaan Sumber Daya Air',
        'S1 Teknik Kelautan',
        'S1 Teknik Lingkungan',
        'S1 Teknik Sipil',
      ],
    },
    {
      faculty: 'Fakultas Teknologi Industri (FTI)',
      programs: [
        'S1 Manajemen Rekayasa Industri',
        'S1 Teknik Bioenergi dan Kemurgi',
        'S1 Teknik Fisika',
        'S1 Teknik Industri',
        'S1 Teknik Kimia',
        'S1 Teknik Pangan',
      ],
    },
    {
      faculty: 'Sekolah Arsitektur, Perencanaan dan Pengembangan Kebijakan (SAPPK)',
      programs: ['S1 Arsitektur', 'S1 Perencanaan Wilayah dan Kota'],
    },
    {
      faculty: 'Sekolah Bisnis dan Manajemen (SBM)',
      programs: ['S1 Kewirausahaan', 'S1 Manajemen'],
    },
    {
      faculty: 'Sekolah Farmasi (SF)',
      programs: ['S1 Farmasi Klinik dan Komunitas', 'S1 Sains dan Teknologi Farmasi'],
    },
    {
      faculty: 'Sekolah Ilmu dan Teknologi Hayati (SITH)',
      programs: [
        'S1 Biologi',
        'S1 Mikrobiologi',
        'S1 Rekayasa Hayati',
        'S1 Rekayasa Pertanian',
        'S1 Rekayasa Kehutanan',
        'S1 Teknologi Pascapanen',
      ],
    },
    {
      faculty: 'Sekolah Teknik Elektro dan Informatika (STEI)',
      programs: [
        'S1 Sistem dan Teknologi Informasi',
        'S1 Teknik Biomedis',
        'S1 Teknik Elektro',
        'S1 Informatika',
        'S1 Teknik Telekomunikasi',
        'S1 Teknik Tenaga Listrik',
      ],
    },
  ],
  sources: [
    { label: 'Program Studi Sarjana ITB', href: 'https://itb.ac.id/program-studi-sarjana' },
    { label: 'Program Sarjana ITB (penerimaan dan skema penerimaan)', href: 'https://itb.ac.id/sarjana' },
    { label: 'ITB Admission - Program Sarjana', href: 'https://admission.itb.ac.id/id/program/sarjana' },
    { label: 'Jadwal PMB 2026/2027', href: 'https://akademik.itb.ac.id/id/pmb-2026' },
  ],
}

export default data
