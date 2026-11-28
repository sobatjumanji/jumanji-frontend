type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type ProgramData = {
  summary: string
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
  summary:
    'Institut Pertanian Bogor (IPB University) berawal dari Fakultas Ilmu Pengetahuan Pertanian Universitas Indonesia di Bogor, cikal bakal pendidikan tinggi pertanian pertama di tanah air pada 1940. IPB dibentuk resmi pada 1 September 1963 dan disahkan dengan Keputusan Presiden RI No. 279 Tahun 1965. Kampus utamanya berada di Dramaga, Bogor, dengan kampus Baranangsiang, Taman Kencana, Gunung Gede, dan Cilibende, serta kampus Sukabumi sebagai PSDKU. Sejak 2005 IPB menerapkan kurikulum mayor-minor dengan lebih dari 500 kombinasi kompetensi, sehingga mahasiswa dapat memperdalam bidang pertanian, perikanan, kelautan, peternakan, kehutanan, kesehatan, ekonomi, sains data, dan rekayasa. Pada penerimaan 2026 IPB membuka 63 program studi, yaitu 46 program sarjana dan 17 program sarjana terapan di Sekolah Vokasi.',
  note:
    'Rujukan penerimaan 2026. Pengelompokan mengikuti tabel daya tampung resmi IPB 2026. Ilmu Gizi berada di Fakultas Kedokteran dan Gizi pada tabel tersebut, sementara halaman program studi sarjana masih menampilkannya di bawah Fakultas Ilmu Sosial dan Ekologi Manusia. Teknik Mesin dan Teknik Kimia adalah prodi baru yang dibuka pada 2026, bersama Pemuliaan Tanaman dan Teknologi Benih di Sekolah Vokasi. Kelas internasional hanya dibuka untuk 13 prodi, dan lima prodi Sekolah Vokasi juga ditawarkan di Kampus Sukabumi.',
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
