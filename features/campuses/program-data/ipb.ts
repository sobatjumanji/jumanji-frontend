type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type ProgramData = {
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const source = (label: string, href: string): Source => ({ label, href })
const group = (faculty: string, level: 'S1' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})

export const ipbProgramData: ProgramData = {
  note:
    'Jelajahi program S1 dan D4 berdasarkan fakultas atau sekolah. Cek lokasi kuliah sebelum memilih.',
  groups: [
    group(
      'Fakultas Pertanian',
      'S1',
      'Smart Agriculture | Manajemen Sumberdaya Lahan | Agronomi dan Hortikultura | Proteksi Tanaman | Arsitektur Lanskap',
    ),
    group('Sekolah Kedokteran Hewan dan Biomedis', 'S1', 'Kedokteran Hewan | Sains Biomedis'),
    group(
      'Fakultas Perikanan dan Ilmu Kelautan',
      'S1',
      'Teknologi dan Manajemen Perikanan Budidaya | Manajemen Sumberdaya Perairan | Teknologi Hasil Perairan | Teknologi dan Manajemen Perikanan Tangkap | Ilmu dan Teknologi Kelautan',
    ),
    group('Fakultas Peternakan', 'S1', 'Teknologi Produksi Ternak | Nutrisi dan Teknologi Pakan | Teknologi Hasil Ternak'),
    group(
      'Fakultas Kehutanan dan Lingkungan',
      'S1',
      'Manajemen Hutan | Teknologi Hasil Hutan | Konservasi Sumberdaya Hutan dan Ekowisata | Silvikultur',
    ),
    group(
      'Fakultas Teknik dan Teknologi',
      'S1',
      'Teknik Pertanian dan Biosistem | Teknologi Pangan | Teknik Industri Pertanian | Teknik Sipil dan Lingkungan | Teknik Mesin | Teknik Kimia',
    ),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1',
      'Bioinformatika | Meteorologi Terapan | Biologi | Kimia | Fisika | Biokimia',
    ),
    group(
      'Fakultas Ekonomi dan Manajemen',
      'S1',
      'Ekonomi Pembangunan | Manajemen | Agribisnis | Ekonomi Sumberdaya dan Lingkungan | Ilmu Ekonomi Syariah',
    ),
    group('Fakultas Ekologi Manusia', 'S1', 'Ilmu Keluarga dan Konsumen | Komunikasi dan Pengembangan Masyarakat'),
    group('Fakultas Kedokteran dan Gizi', 'S1', 'Kedokteran | Ilmu Gizi'),
    group('Sekolah Bisnis', 'S1', 'Bisnis'),
    group(
      'Sekolah Sains Data, Matematika, dan Informatika',
      'S1',
      'Statistika dan Sains Data | Matematika | Ilmu Komputer | Aktuaria | Kecerdasan Buatan',
    ),
    group(
      'Sekolah Vokasi',
      'D4',
      'Komunikasi Digital dan Media | Ekowisata | Teknologi Rekayasa Perangkat Lunak | Teknologi Rekayasa Komputer | Supervisor Jaminan Mutu Pangan | Manajemen Industri Jasa Makanan dan Gizi | Pemuliaan Tanaman dan Teknologi Benih | Teknologi dan Manajemen Pembenihan Ikan | Teknologi dan Manajemen Ternak | Manajemen Agribisnis | Manajemen Industri | Analisis Kimia | Teknik dan Manajemen Lingkungan | Akuntansi | Paramedik Veteriner | Teknologi dan Manajemen Produksi Perkebunan | Teknologi Produksi dan Pengembangan Masyarakat Pertanian',
    ),
    group(
      'Kampus Sukabumi (PSDKU)',
      'D4',
      'Komunikasi Digital dan Media | Ekowisata | Teknologi dan Manajemen Pembenihan Ikan | Teknologi dan Manajemen Ternak | Manajemen Agribisnis',
    ),
  ],
  sources: [
    source('Sejarah IPB', 'https://www.ipb.ac.id/page/sejarah-ipb/'),
    source('Program Studi Sarjana IPB', 'https://www.ipb.ac.id/page/program-studi-sarjana/'),
    source('Daya tampung dan keketatan 2026', 'https://admisi.ipb.ac.id/daya-tampung-dan-keketatan/'),
    source('Program Studi Sekolah Vokasi 2025', 'https://sv.ipb.ac.id/program-studi-2025-2/'),
    source('Kampus Sukabumi Sekolah Vokasi', 'https://sv.ipb.ac.id/kampus-sukabumi/'),
    source(
      'Penerimaan mahasiswa baru 2026',
      'https://www.ipb.ac.id/news/index/2026/02/penerimaan-mahasiswa-baru-ipb-university-tahun-2026/',
    ),
  ],
}

export default ipbProgramData
