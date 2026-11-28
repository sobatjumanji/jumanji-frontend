type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UinSukaProgramData = {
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

const data: UinSukaProgramData = {
  summary:
    'Universitas Islam Negeri Sunan Kalijaga Yogyakarta (UIN Suka) berawal dari Perguruan Tinggi Agama Islam Negeri (PTAIN) Yogyakarta yang diresmikan pada 26 September 1951 berdasarkan Peraturan Presiden Nomor 34 Tahun 1950, dengan Prof. K.H.R. Mohammad Adnan sebagai rektor pertama. Pada 24 Agustus 1960 PTAIN digabungkan dengan Akademi Dinas Ilmu Agama (ADIA) Jakarta menjadi Institut Agama Islam Negeri (IAIN) Sunan Kalijaga, dan pada 14 Oktober 2004 berstatus universitas melalui Keputusan Presiden Nomor 50 Tahun 2004. Kampusnya berada di Jalan Laksda Adisucipto, Papringan, Depok, Sleman, Yogyakarta. UIN Suka adalah PTKIN pertama yang meraih akreditasi institusi Unggul, serta membuka jalur pendidikan vokasi pertama melalui program Sarjana Terapan (D4) Teknologi Produksi Halal pada 2026. Dalam penerimaan 2026, kampus membuka program sarjana di sembilan fakultas, termasuk Fakultas Ilmu Kedokteran dan Kesehatan yang baru, serta satu program Sarjana Terapan.',
  note:
    'Rujukan tabel daya tampung penerimaan 2026 pada portal Admisi UIN Suka. Jalur masuk yang dilayani: SNBP, SNBT/UTBK, SPAN-PTKIN, UM-PTKIN, dan jalur Mandiri (CBT Online, Portofolio Skor UTBK/UM-PTKIN, Prestasi, CBT Kedokteran, Afirmasi Difabel dan 3T, Keberagaman, IUP, serta mahasiswa asing melalui CDCIA), ditambah jalur Kerjasama dan Fast Track S1 ke S2. Tabel resmi memuat 49 baris program studi (48 S1 dan 1 D4), sementara teks pengantar halaman menyebut total 46 pilihan program studi; alokasi kuota Kedokteran, Gizi, Keselamatan dan Kesehatan Kerja (K3), dan Fisioterapi ditandai masih estimasi. Sembilan prodi menawarkan kelas internasional (IUP) dengan bahasa pengantar bahasa asing. Program Studi Informatika pada tabel 2025 kini tampil sebagai Teknik Informatika, dan Sains Biomedis serta prodi kesehatan baru sudah tercantum pada tabel 2026.',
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
