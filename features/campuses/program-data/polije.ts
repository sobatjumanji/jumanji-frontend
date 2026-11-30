type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type PolijeProgramDossier = {
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const polijeDossier: PolijeProgramDossier = {
  note:
    'Jelajahi program D3 dan D4 berdasarkan jurusan. Cek lokasi kuliah dan jalur masuk di laman PMB.',
  groups: [
    {
      faculty: 'Jurusan Produksi Pertanian',
      programs: [
        'D3 Produksi Tanaman Hortikultura',
        'D3 Produksi Tanaman Perkebunan',
        'D4 Teknik Produksi Benih',
        'D4 Teknologi Produksi Tanaman Pangan',
        'D4 Budidaya Tanaman Perkebunan',
        'D4 Pengelolaan Perkebunan Kopi',
      ],
    },
    {
      faculty: 'Jurusan Teknologi Pertanian',
      programs: [
        'D3 Keteknikan Pertanian',
        'D3 Teknologi Industri Pangan',
        'D4 Teknologi Rekayasa Pangan',
        'D4 Teknologi Rekayasa Pengemasan',
      ],
    },
    {
      faculty: 'Jurusan Peternakan',
      programs: [
        'D3 Produksi Ternak',
        'D4 Manajemen Bisnis Unggas',
        'D4 Teknologi Pakan Ternak',
      ],
    },
    {
      faculty: 'Jurusan Manajemen Agribisnis',
      programs: [
        'D3 Manajemen Agribisnis',
        'D4 Manajemen Agroindustri',
        'D3 Manajemen Agribisnis (PSDKU Nganjuk)',
        'D4 Manajemen Agroindustri (PSDKU Sidoarjo)',
        'D4 Manajemen Agribisnis (PSDKU Ngawi)',
        'D4 Manajemen Agribisnis (Kampus Bondowoso)',
      ],
    },
    {
      faculty: 'Jurusan Teknologi Informasi',
      programs: [
        'D3 Manajemen Informatika',
        'D3 Teknik Komputer',
        'D4 Teknik Informatika',
        'D4 Teknologi Rekayasa Komputer',
        'D3 Manajemen Informatika (Kelas Internasional)',
        'D4 Teknik Informatika (Kelas Internasional)',
        'D4 Teknik Informatika (PSDKU Nganjuk)',
        'D4 Teknik Informatika (PSDKU Sidoarjo)',
        'D4 Teknologi Rekayasa Perangkat Lunak (PSDKU Sabu Raijua)',
      ],
    },
    {
      faculty: 'Jurusan Bahasa, Komunikasi dan Pariwisata',
      programs: [
        'D3 Bahasa Inggris',
        'D4 Destinasi Pariwisata',
        'D4 Produksi Media (Kampus Bondowoso)',
      ],
    },
    {
      faculty: 'Jurusan Kesehatan',
      programs: [
        'D4 Manajemen Informasi Kesehatan',
        'D4 Gizi Klinik',
        'D4 Promosi Kesehatan',
        'D4 Manajemen Informasi Kesehatan (PSDKU Ngawi)',
      ],
    },
    {
      faculty: 'Jurusan Teknik',
      programs: [
        'D4 Mesin Otomotif',
        'D4 Teknik Energi Terbarukan',
        'D4 Teknologi Rekayasa Mekatronika',
      ],
    },
    {
      faculty: 'Jurusan Bisnis',
      programs: [
        'D4 Akuntansi Sektor Publik',
        'D4 Manajemen Pemasaran Internasional',
        'D4 Bisnis Digital (Kampus Bondowoso)',
      ],
    },
    {
      faculty: 'Program Pascasarjana',
      programs: [
        'S2 Magister Terapan Agribisnis',
        'S2 Magister Terapan Sains Data Terapan',
      ],
    },
  ],
  sources: [
    {
      label: 'POLIJE — Jurusan & Program Studi',
      href: 'https://polije.ac.id/program-studi',
    },
    {
      label: 'POLIJE — Penerimaan Mahasiswa Baru 2026',
      href: 'https://polije.ac.id/pmb',
    },
    {
      label: 'POLIJE — Sejarah kampus',
      href: 'https://polije.ac.id/sejarah/',
    },
  ],
}

export default polijeDossier
