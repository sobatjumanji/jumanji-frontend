export const unairProgramGroups = [
  {
    faculty: 'Fakultas Kedokteran',
    programs: ['S1 Kebidanan', 'S1 Kedokteran'],
  },
  {
    faculty: 'Fakultas Kedokteran Gigi',
    programs: ['S1 Kedokteran Gigi'],
  },
  {
    faculty: 'Fakultas Hukum',
    programs: ['S1 Ilmu Hukum'],
  },
  {
    faculty: 'Fakultas Ekonomi dan Bisnis',
    programs: ['S1 Akuntansi', 'S1 Ekonomi Islam', 'S1 Ilmu Ekonomi', 'S1 Manajemen'],
  },
  {
    faculty: 'Fakultas Farmasi',
    programs: ['S1 Farmasi'],
  },
  {
    faculty: 'Fakultas Kedokteran Hewan',
    programs: ['S1 Kedokteran Hewan'],
  },
  {
    faculty: 'Fakultas Ilmu Sosial dan Ilmu Politik',
    programs: [
      'S1 Administrasi Publik',
      'S1 Antropologi',
      'S1 Ilmu Hubungan Internasional',
      'S1 Ilmu Komunikasi',
      'S1 Ilmu Informasi dan Perpustakaan',
      'S1 Ilmu Politik',
      'S1 Sosiologi',
    ],
  },
  {
    faculty: 'Fakultas Sains dan Teknologi',
    programs: [
      'S1 Biologi',
      'S1 Fisika',
      'S1 Kimia',
      'S1 Matematika',
      'S1 Sistem Informasi',
      'S1 Statistika',
      'S1 Teknik Biomedis',
      'S1 Teknik Lingkungan',
    ],
  },
  {
    faculty: 'Fakultas Kesehatan Masyarakat',
    programs: ['S1 Gizi', 'S1 Kesehatan Masyarakat'],
  },
  {
    faculty: 'Fakultas Psikologi',
    programs: ['S1 Psikologi'],
  },
  {
    faculty: 'Fakultas Ilmu Budaya',
    programs: [
      'S1 Bahasa dan Sastra Indonesia',
      'S1 Bahasa dan Sastra Inggris',
      'S1 Bahasa dan Sastra Jepang',
      'S1 Ilmu Sejarah',
    ],
  },
  {
    faculty: 'Fakultas Keperawatan',
    programs: ['S1 Keperawatan'],
  },
  {
    faculty: 'Fakultas Perikanan dan Kelautan',
    programs: ['S1 Akuakultur', 'S1 Teknologi Hasil Perikanan'],
  },
  {
    faculty: 'Fakultas Vokasi',
    programs: [
      'D3 Bahasa Inggris',
      'D3 Keperawatan',
      'D3 Perpajakan',
      'D4 Akuntansi Bisnis Digital',
      'D4 Destinasi Pariwisata',
      'D4 Fisioterapi',
      'D4 Kearsipan dan Informasi Digital',
      'D4 Keselamatan dan Kesehatan Kerja',
      'D4 Manajemen Komunikasi Pemasaran',
      'D4 Manajemen Perhotelan',
      'D4 Manajemen Perkantoran Digital',
      'D4 Perbankan dan Keuangan',
      'D4 Pengobat Tradisional',
      'D4 Teknik Informatika',
      'D4 Teknologi Kesehatan Gigi',
      'D4 Teknologi Laboratorium Medik',
      'D4 Teknologi Radiologi Pencitraan',
      'D4 Teknologi Rekayasa Instrumentasi dan Kontrol',
      'D4 Teknologi Veteriner',
    ],
  },
  {
    faculty: 'Fakultas Teknologi Maju dan Multidisiplin',
    programs: [
      'S1 Rekayasa Nanoteknologi',
      'S1 Teknik Elektro',
      'S1 Teknik Industri',
      'S1 Teknik Robotika dan Kecerdasan Buatan',
      'S1 Teknologi Sains Data',
    ],
  },
  {
    faculty: 'Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam (FIKKIA) Banyuwangi',
    programs: [
      'S1 Akuakultur (FIKKIA Banyuwangi)',
      'S1 Kedokteran (FIKKIA Banyuwangi)',
      'S1 Kedokteran Hewan (FIKKIA Banyuwangi)',
      'S1 Kesehatan Masyarakat (FIKKIA Banyuwangi)',
    ],
  },
] as const satisfies readonly { faculty: string; programs: readonly string[] }[]

export const unairProgramSources = [
  {
    label: 'PPMB UNAIR — katalog lengkap Program Studi Sarjana',
    href: 'https://ppmb.unair.ac.id/id/program-studi-sarjana?menu=program-studi',
  },
  {
    label: 'UNAIR — Education dan daftar fakultas',
    href: 'https://unair.ac.id/en/education',
  },
  {
    label: 'PPMB UNAIR — Program Studi Diploma Tiga',
    href: 'https://ppmb.unair.ac.id/id/program-studi-diploma-3?menu=study-program',
  },
  {
    label: 'PPMB UNAIR — Program Studi Sarjana Terapan (D4)',
    href: 'https://ppmb.unair.ac.id/id/program-studi-diploma-4?menu=study-program',
  },
  {
    label: 'Fakultas Vokasi UNAIR — Program Studi',
    href: 'https://vokasi.unair.ac.id/program-studi',
  },
  {
    label: 'FTMM UNAIR — Program Studi (S1)',
    href: 'https://ftmm.unair.ac.id/program-studi',
  },
  {
    label: 'FKM UNAIR — Program Studi Sarjana',
    href: 'https://fkm.unair.ac.id/program-studi-sarjana-s1',
  },
  {
    label: 'FPK UNAIR — Program Studi',
    href: 'https://fpk.unair.ac.id/program-studi',
  },
] as const satisfies readonly { label: string; href: string }[]
