type ProgramGroup = { faculty: string; programs: readonly string[] }
type Source = { label: string; href: string }

export type UnejDossier = {
  summary: string
  note: string
  groups: readonly ProgramGroup[]
  sources: readonly Source[]
}

const group = (faculty: string, names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | '),
})

export const unejDossier: UnejDossier = {
  summary:
    'Universitas Jember (UNEJ) berawal dari gagasan dr. R. Achmad, R. Th. Soengedi, dan R. M. Soerachman yang membentuk Panitia Triumviraat pada 1 April 1957, lalu mendirikan Yayasan Universitas Tawang Alun yang melahirkan Universitas Tawang Alun (UNITA). Berdasarkan Keputusan Menteri PTIP No. 151 Tahun 1964, kampus ini resmi menjadi Universitas Negeri Djember dan kini mengurus 15 fakultas, Program Pascasarjana, serta Kampus Vokasi Jubung. Selain program sarjana di Kampus Tegalboto, UNEJ membuka beberapa prodi di Kampus 2 Bondowoso, Kampus 3 Lumajang, dan Kampus 4 Kota Pasuruan, serta program diploma dan sarjana terapan vokasi.',
  note: 'Rujukan penerimaan mahasiswa baru 2026 (SNBP dan SNBT) dan katalog Kampus Vokasi. Pengelompokan prodi S1 dan D3 mengikuti tabel UKT resmi UNEJ, sedangkan tiga prodi D4 dikelompokkan di Kampus Vokasi Jubung sesuai katalog vokasi. Sebagian prodi hanya dibuka di jalur tertentu, dan ketersediaan tiap prodi per jalur dapat berbeda setiap tahun. Cek kembali pada lamannya untuk daftar terbaru.',
  groups: [
    group('Fakultas Hukum', 'S1 Ilmu Hukum'),
    group(
      'Fakultas Ilmu Sosial dan Ilmu Politik',
      'S1 Hubungan Internasional | S1 Ilmu Administrasi Negara | S1 Ilmu Administrasi Bisnis/Niaga | S1 Ilmu Kesejahteraan Sosial | S1 Sosiologi | D3 Perpajakan | D3 Usaha Perjalanan Wisata',
    ),
    group(
      'Fakultas Pertanian',
      'S1 Agroteknologi/Agroekoteknologi | S1 Agribisnis | S1 Agribisnis (Kampus Bondowoso) | S1 Proteksi Tanaman | S1 Ilmu Tanah | S1 Agronomi | S1 Ilmu Pertanian (Perkebunan, Kampus Bondowoso) | S1 Penyuluhan Pertanian | S1 Peternakan (Kampus Bondowoso)',
    ),
    group(
      'Fakultas Ekonomi dan Bisnis',
      'S1 Ekonomi Pembangunan | S1 Manajemen | S1 Akuntansi | S1 Akuntansi (Kampus Bondowoso) | S1 Ekonomi Syariah | S1 Ekonomi Syariah (Kampus Bondowoso) | D3 Manajemen Perusahaan | D3 Administrasi Keuangan | D3 Kesekretariatan | D3 Akuntansi',
    ),
    group(
      'Fakultas Keguruan dan Ilmu Pendidikan',
      'S1 Pendidikan Matematika | S1 Pendidikan Matematika (Kampus Bondowoso) | S1 Pendidikan Fisika | S1 Pendidikan Biologi | S1 Pendidikan IPA | S1 Pendidikan Luar Sekolah | S1 Pendidikan Guru Sekolah Dasar | S1 Pendidikan Guru Sekolah Dasar (Kampus Bondowoso) | S1 Pendidikan Guru PAUD | S1 Pendidikan Ekonomi | S1 Pendidikan Sejarah | S1 Pendidikan Geografi | S1 Pendidikan Bahasa Inggris | S1 Pendidikan Bahasa dan Sastra Indonesia',
    ),
    group(
      'Fakultas Ilmu Budaya',
      'S1 Sastra Inggris | S1 Sastra Indonesia | S1 Ilmu Sejarah | S1 Televisi dan Film',
    ),
    group(
      'Fakultas Teknologi Pertanian',
      'S1 Teknologi Hasil Pertanian | S1 Teknik Pertanian | S1 Teknologi Industri Pertanian',
    ),
    group('Fakultas Kedokteran Gigi', 'S1 Pendidikan Dokter Gigi'),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1 Matematika | S1 Fisika | S1 Kimia | S1 Biologi',
    ),
    group('Fakultas Kedokteran', 'S1 Pendidikan Dokter'),
    group(
      'Fakultas Kesehatan Masyarakat',
      'S1 Kesehatan Masyarakat | S1 Gizi (Kampus Bondowoso)',
    ),
    group(
      'Fakultas Teknik',
      'S1 Teknik Mesin | S1 Teknik Elektro | S1 Teknik Sipil | S1 Perencanaan Wilayah dan Kota | S1 Teknik Kimia | S1 Teknik Lingkungan | S1 Teknik Konstruksi Perkapalan | S1 Teknik Pertambangan | S1 Teknik Perminyakan',
    ),
    group('Fakultas Farmasi', 'S1 Farmasi'),
    group(
      'Fakultas Keperawatan',
      'S1 Ilmu Keperawatan | S1 Ilmu Keperawatan (Kampus Lumajang) | D3 Keperawatan (Kampus Lumajang) | D3 Keperawatan (Kampus Pasuruan)',
    ),
    group(
      'Fakultas Ilmu Komputer',
      'S1 Sistem Informasi | S1 Teknologi Informasi | S1 Informatika',
    ),
    group('Kampus Vokasi Jubung', 'D4 Rekayasa Perancangan Mekanik | D4 Teknologi Rekayasa Elektronika | D4 Teknologi Rekayasa Konstruksi Bangunan Gedung'),
  ],
  sources: [
    {
      label: 'UNEJ — Sejarah dan profil universitas',
      href: 'https://unej.ac.id/profil-unej/',
    },
    {
      label: 'UNEJ — Pendidikan dan daftar fakultas',
      href: 'https://unej.ac.id/pendidikan/',
    },
    {
      label: 'UNEJ — Penerimaan mahasiswa baru 2026 (daftar prodi SNBP dan SNBT)',
      href: 'https://unej.ac.id/penerimaan-mahasiswa-baru/',
    },
    {
      label: 'Kampus Vokasi UNEJ — Program Studi',
      href: 'https://vokasi.unej.ac.id/pendidikan/',
    },
    {
      label: 'UNEJ — Kampus 2 Bondowoso',
      href: 'https://unej.ac.id/kampus-2-bondowoso/',
    },
    {
      label: 'UNEJ — Kampus 3 Lumajang',
      href: 'https://unej.ac.id/kampus-3-lumajang/',
    },
    {
      label: 'UNEJ — Kampus 4 Kota Pasuruan',
      href: 'https://unej.ac.id/kampus-4-pasuruan/',
    },
  ],
}

export default unejDossier
