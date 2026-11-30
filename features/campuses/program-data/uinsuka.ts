type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UinSukaProgramData = {
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const source = (label: string, href: string): Source => ({ label, href })
const group = (faculty: string, level: 'S1' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})

const data: UinSukaProgramData = {
  note:
    'Jelajahi program S1 dan D4 berdasarkan fakultas. Pilihan prodi bergantung pada jalur masuk.',
  groups: [
    group(
      'Fakultas Adab dan Ilmu Budaya',
      'S1',
      'Bahasa dan Sastra Arab | Sejarah dan Kebudayaan Islam | Ilmu Perpustakaan | Sastra Inggris',
    ),
    group(
      'Fakultas Dakwah dan Komunikasi',
      'S1',
      'Komunikasi dan Penyiaran Islam | Bimbingan dan Konseling Islam | Pengembangan Masyarakat Islam | Manajemen Dakwah | Ilmu Kesejahteraan Sosial',
    ),
    group(
      'Fakultas Ekonomi dan Bisnis Islam',
      'S1',
      "Ekonomi Syari'ah | Perbankan Syari'ah | Manajemen Keuangan Syari'ah | Akuntansi Syari'ah",
    ),
    group('Fakultas Ilmu Sosial dan Humaniora', 'S1', 'Psikologi | Sosiologi | Ilmu Komunikasi'),
    group(
      'Fakultas Ilmu Tarbiyah dan Keguruan',
      'S1',
      'Pendidikan Matematika | Pendidikan Fisika | Pendidikan Kimia | Pendidikan Biologi | Pendidikan Agama Islam | Pendidikan Bahasa Arab | Manajemen Pendidikan Islam | Pendidikan Guru Madrasah Ibtidaiyah | Pendidikan Islam Anak Usia Dini',
    ),
    group(
      'Fakultas Sains dan Teknologi',
      'S1',
      'Matematika | Fisika | Kimia | Biologi | Teknik Informatika | Teknik Industri | Arsitektur | Sains Biomedis',
    ),
    group('Fakultas Sains dan Teknologi', 'D4', 'Teknologi Produksi Halal'),
    group(
      "Fakultas Syari'ah dan Hukum",
      'S1',
      'Ilmu Hukum | Hukum Keluarga Islam | Perbandingan Mazhab | Hukum Tata Negara | Hukum Ekonomi Syariah',
    ),
    group(
      'Fakultas Ushuluddin dan Pemikiran Islam',
      'S1',
      'Aqidah dan Filsafat Islam | Studi Agama - Agama | Ilmu Al Quran dan Tafsir | Sosiologi Agama | Ilmu Hadis | Studi Islam',
    ),
    group(
      'Fakultas Ilmu Kedokteran dan Kesehatan',
      'S1',
      'Kedokteran | Gizi | Keselamatan dan Kesehatan Kerja | Fisioterapi',
    ),
  ],
  sources: [
    source(
      'Program Studi dan Daya Tampung UIN Sunan Kalijaga 2026',
      'https://admisi.uin-suka.ac.id/id/page/program-studi-sarjana',
    ),
    source(
      'Jalur Seleksi Sarjana dan Sarjana Terapan UIN Sunan Kalijaga',
      'https://admisi.uin-suka.ac.id/id/page/jalur-seleksi-sarjana',
    ),
    source(
      'Sekilas UIN Sunan Kalijaga (profil dan akreditasi institusi)',
      'https://uin-suka.ac.id/id/page/universitas/71-profil',
    ),
    source(
      'Izin tiga prodi baru bidang kesehatan: Gizi, K3, dan Fisioterapi',
      'https://uin-suka.ac.id/id/show/berita/3908-1/uin-sunan-kalijaga-perluas-keilmuan-kesehatan-mendiktisaintek-terbitkan-izin-tiga-prodi-baru',
    ),
    source(
      'Pembukaan pendidikan vokasi pertama: D4 Teknologi Produksi Halal',
      'https://uin-suka.ac.id/id/show/berita/3213-1/pertama-kali-buka-pendidikan-vokasi-uin-sunan-kalijaga-hadirkan-d4-teknologi-produksi-halal',
    ),
    source('Sejarah UIN Sunan Kalijaga Yogyakarta', 'https://lib.uin-suka.ac.id/berita/read/sejarah'),
    source(
      'International Undergraduate Program (kelas internasional)',
      'https://admisi.uin-suka.ac.id/page/international-undergraduate-program',
    ),
  ],
}

export default data
