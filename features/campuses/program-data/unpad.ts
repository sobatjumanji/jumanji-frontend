type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

const group = (faculty: string, level: 'S1' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})

const unpadDossier = {
  summary:
    'Universitas Padjadjaran (Unpad) berdiri pada 11 September 1957 di Bandung dan kini berstatus Perguruan Tinggi Negeri Badan Hukum. Kampus utamanya berada di Jatinangor, Sumedang, dengan kampus tambahan di Pangandaran dan Jakarta. Unpad administers program Sarjana melalui 16 fakultas dan program Sarjana Terapan melalui Sekolah Vokasi yang resmi diresmikan pada 2024.',
  note:
    'Rujukan daftar program studi pada halaman akademik Unpad dan katalog Sekolah Vokasi. Beberapa program hosted tersedia di Kampus Pangandaran (PSDKU) dan ditampilkan terpisah. Kuota SMUP 2026: 8.257 untuk Sarjana (2.109 SNBP, 2.775 SNBT, 3.373 Mandiri) dan 1.186 untuk Sarjana Terapan. Cek SMUP Unpad untuk jalur, syarat, dan daya tampung terbaru.',
  groups: [
    group(
      'Fakultas Ilmu Sosial dan Ilmu Politik',
      'S1',
      'Administrasi Bisnis | Administrasi Publik | Antropologi | Hubungan Internasional | Ilmu Pemerintahan | Ilmu Politik | Kesejahteraan Sosial | Sosiologi',
    ),
    group('Fakultas Pertanian', 'S1', 'Agribisnis | Agroteknologi'),
    group('Fakultas Ekonomi dan Bisnis', 'S1', 'Akuntansi | Bisnis Digital | Ekonomi Islam | Ilmu Ekonomi | Manajemen'),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1',
      'Biologi | Fisika | Geofisika | Ilmu Aktuaria | Kimia | Matematika | Statistika | Teknik Elektro | Teknik Informatika',
    ),
    group('Fakultas Farmasi', 'S1', 'Farmasi | Rekayasa Kosmetik'),
    group(
      'Fakultas Ilmu Komunikasi',
      'S1',
      'Hubungan Masyarakat | Ilmu Komunikasi | Jurnalistik | Manajemen Komunikasi | Perpustakaan dan Sains Informasi | Televisi dan Film',
    ),
    group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
    group('Fakultas Perikanan dan Ilmu Kelautan', 'S1', 'Ilmu Kelautan | Perikanan'),
    group('Fakultas Kedokteran', 'S1', 'Kedokteran | Kedokteran Hewan'),
    group('Fakultas Kedokteran Gigi', 'S1', 'Kedokteran Gigi'),
    group('Fakultas Keperawatan', 'S1', 'Keperawatan'),
    group('Fakultas Peternakan', 'S1', 'Peternakan'),
    group('Fakultas Psikologi', 'S1', 'Psikologi'),
    group(
      'Fakultas Ilmu Budaya',
      'S1',
      'Sastra Arab | Sastra Indonesia | Sastra Inggris | Sastra Jepang | Sastra Jerman | Sastra Perancis | Sastra Rusia | Sastra Sunda | Sejarah',
    ),
    group('Fakultas Teknik Geologi', 'S1', 'Teknik Geologi'),
    group('Fakultas Teknologi Industri Pertanian', 'S1', 'Teknik Pertanian | Teknologi Industri Pertanian | Teknologi Pangan'),
    group('Kampus Pangandaran (PSDKU)', 'S1', 'Administrasi Bisnis | Ilmu Komunikasi | Keperawatan | Perikanan Laut Tropis | Peternakan'),
    group(
      'Sekolah Vokasi',
      'D4',
      'Administrasi Keuangan Publik | Administrasi Pemerintahan | Agroteknopreneur | Akuntansi Perpajakan | Akuntansi Sektor Publik | Bahasa dan Budaya Tiongkok | Bisnis Internasional | Bisnis Logistik | Kearsipan Digital | Kebidanan | Manajemen Produksi Media | Pariwisata Bahari | Pemasaran Digital | Teknologi Industri Kimia',
    ),
  ],
  sources: [
    {
      label: 'Unpad — Halaman Akademik: daftar program studi Sarjana',
      href: 'https://www.unpad.ac.id/akademik/',
    },
    {
      label: 'Unpad — Sekolah Vokasi: daftar program studi Sarjana Terapan',
      href: 'https://vokasi.unpad.ac.id/akademik/program-studi',
    },
    {
      label: 'Unpad — profil Sekolah Vokasi',
      href: 'https://www.unpad.ac.id/fakultas/sekolah-vokasi/',
    },
    {
      label: 'Unpad — Sejarah Universitas Padjadjaran',
      href: 'https://www.unpad.ac.id/universitas/sejarah/',
    },
    {
      label: 'SMUP Unpad — informasi Seleksi Masuk Universitas Padjadjaran',
      href: 'https://smup.unpad.ac.id/',
    },
    {
      label: 'Unpad — kuota dan jalur penerimaan mahasiswa baru 2026',
      href: 'https://www.unpad.ac.id/2026/04/pendaftaran-smup-mandiri-dibuka-ukt-dan-ipi-tidak-naik-serta-ada-program-keberpihakan-unpad/',
    },
  ],
}

export default unpadDossier
