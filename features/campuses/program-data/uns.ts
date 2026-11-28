type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UnsDossier = {
  summary: string
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const group = (faculty: string, names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | '),
})

const unsDossier: UnsDossier = {
  summary:
    'Universitas Sebelas Maret (UNS) adalah perguruan tinggi negeri yang berpusat di Surakarta. ' +
    'Kampus ini lahir dari Universitas Gabungan Surakarta yang didirikan pada 1 Juni 1975 dan resmi ' +
    'diresmikan sebagai Universitas Negeri Surakarta Sebelas Maret pada 11 Maret 1976, lalu berganti ' +
    'nama menjadi Universitas Sebelas Maret melalui Keputusan Presiden RI No. 55 Tahun 1982. Kampus ' +
    'induknya berada di Kentingan, Jebres, Surakarta. UNS kini menaungi 14 fakultas, Sekolah Pascasarjana, ' +
    'dan Sekolah Vokasi, dengan program sarjana, sarjana terapan, diploma, hingga program profesi. ' +
    'Selain kampus induk, UNS menyelenggarakan program di Kampus Kabupaten Kebumen, ' +
    'Kampus Kabupaten Magetan, dan Kampus Kabupaten Madiun.',
  note:
    'Rujukan penerimaan mahasiswa baru UNS (SPMB) untuk jenjang Sarjana dan Vokasi, serta katalog resmi ' +
    'Daftar Program Studi UNS. Pengelompokan fakultas mengikuti katalog resmi, sedangkan nama prodi ' +
    'mengikuti tabel program studi dan daya tampung SPMB UNS. Beberapa prodi hanya tersedia di jalur ' +
    'tertentu (SNBP, SNBT, atau Seleksi Mandiri), dan ketersediaan tiap prodi per jalur dapat berbeda ' +
    'setiap tahun. Cek daftar terbaru di SPMB UNS.',
  groups: [
    group(
      'Fakultas Ekonomi dan Bisnis',
      'S1 Akuntansi | S1 Bisnis Digital | S1 Ekonomi dan Keuangan Islam | S1 Ekonomi Pembangunan | ' +
        'S1 Manajemen | D3 Akuntansi | D3 Manajemen Administrasi | D3 Perpajakan | D4 Manajemen Bisnis | ' +
        'D4 Manajemen Perdagangan Internasional | D4 Pemasaran Digital | D4 Perbankan dan Keuangan Digital',
    ),
    group('Fakultas Hukum', 'S1 Ilmu Hukum'),
    group(
      'Fakultas Ilmu Budaya',
      'S1 Bahasa dan Kebudayaan Jepang | S1 Bahasa Mandarin dan Kebudayaan Tiongkok | S1 Ilmu Sejarah | ' +
        'S1 Sastra Arab | S1 Sastra Daerah | S1 Sastra Indonesia | S1 Sastra Inggris',
    ),
    group(
      'Fakultas Ilmu Sosial dan Ilmu Politik',
      'S1 Hubungan Internasional | S1 Ilmu Administrasi Negara | S1 Ilmu Komunikasi | S1 Sosiologi | ' +
        'D3 Komunikasi Terapan | D3 Perpustakaan | D4 Demografi dan Pencatatan Sipil | ' +
        'D4 Perpustakaan dan Informasi',
    ),
    group(
      'Fakultas Kedokteran',
      'S1 Kebidanan | S1 Kedokteran | D4 Kebidanan (Sarjana Terapan Kebidanan)',
    ),
    group(
      'Fakultas Keguruan dan Ilmu Pendidikan',
      'S1 Bimbingan dan Konseling | S1 Pendidikan Administrasi Perkantoran | S1 Pendidikan Akuntansi | ' +
        'S1 Pendidikan Bahasa dan Sastra Indonesia | S1 Pendidikan Bahasa Inggris | S1 Pendidikan Bahasa Jawa | ' +
        'S1 Pendidikan Biologi | S1 Pendidikan Ekonomi | S1 Pendidikan Fisika | S1 Pendidikan Geografi | ' +
        'S1 Pendidikan Guru Pendidikan Anak Usia Dini | S1 Pendidikan Guru Sekolah Dasar | ' +
        'S1 Pendidikan Ilmu Pengetahuan Alam | S1 Pendidikan Kimia | S1 Pendidikan Luar Biasa | ' +
        'S1 Pendidikan Matematika | S1 Pendidikan Pancasila dan Kewarganegaraan | S1 Pendidikan Sejarah | ' +
        'S1 Pendidikan Seni Rupa | S1 Pendidikan Sosiologi Antropologi | S1 Pendidikan Teknik Bangunan | ' +
        'S1 Pendidikan Teknik Informatika dan Komputer | S1 Pendidikan Teknik Mesin | S1 Teknologi Pendidikan',
    ),
    group(
      'Fakultas Keolahragaan',
      'S1 Pendidikan Jasmani, Kesehatan dan Rekreasi | S1 Pendidikan Kepelatihan Olahraga',
    ),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1 Biologi | S1 Farmasi | S1 Fisika | S1 Ilmu Lingkungan | S1 Kimia | S1 Matematika | S1 Statistika',
    ),
    group(
      'Fakultas Pertanian',
      'S1 Agribisnis | S1 Agroteknologi | S1 Ilmu Tanah | S1 Ilmu Teknologi Pangan | ' +
        'S1 Pengelolaan Hutan | S1 Penyuluhan dan Komunikasi Pertanian | S1 Proteksi Tanaman',
    ),
    group('Fakultas Peternakan', 'S1 Peternakan'),
    group('Fakultas Psikologi', 'S1 Psikologi'),
    group(
      'Fakultas Seni Rupa dan Desain',
      'S1 Desain Interior | S1 Desain Komunikasi Visual | S1 Desain Mode | S1 Seni Rupa',
    ),
    group(
      'Fakultas Teknik',
      'S1 Arsitektur | S1 Perencanaan Wilayah dan Kota | S1 Teknik Elektro | S1 Teknik Industri | ' +
        'S1 Teknik Kimia | S1 Teknik Mesin | S1 Teknik Sipil | D3 Teknik Kimia | D3 Teknik Mesin | ' +
        'D3 Teknik Sipil | D4 Manajemen Konstruksi | D4 Teknologi Rekayasa Manufaktur',
    ),
    group(
      'Fakultas Teknologi Informasi dan Sains Data',
      'S1 Informatika | S1 Sains Data | D3 Teknik Informatika | ' +
        'D4 Teknologi Informasi dan Kecerdasan Artifisial',
    ),
    group(
      'Sekolah Vokasi',
      'D3 Agribisnis | D3 Budi Daya Ternak | D3 Farmasi | D3 Kebidanan | D3 Usaha Perjalanan Wisata | ' +
        'D4 Bahasa Inggris untuk Komunikasi Bisnis dan Profesional | ' +
        'D4 Bahasa Mandarin untuk Komunikasi Bisnis dan Profesional | D4 Desain Media Digital | ' +
        'D4 Keperawatan Anestesiologi | D4 Keselamatan dan Kesehatan Kerja | D4 Teknologi Rekayasa Pangan',
    ),
    group(
      'Kampus Kabupaten Magetan dan Madiun',
      'D3 Agribisnis (Kampus Kabupaten Magetan) | D3 Akuntansi (Kampus Kabupaten Madiun) | ' +
        'D3 Manajemen Pemasaran (Kampus Kabupaten Magetan) | D3 Perpajakan (Kampus Kabupaten Magetan) | ' +
        'D3 Teknik Informatika (Kampus Kabupaten Madiun)',
    ),
    group(
      'PSDKU Kebumen',
      'S1 Ilmu Administrasi Negara (Kampus Kebumen) | S1 Informatika (PSDKU Kebumen) | ' +
        'S1 Pendidikan Guru Sekolah Dasar (Kampus Kabupaten Kebumen)',
    ),
  ],
  sources: [
    {
      label: 'Sejarah Universitas Sebelas Maret',
      href: 'https://uns.ac.id/id/tentang-uns/sejarah-uns',
    },
    {
      label: 'Profil Universitas Sebelas Maret',
      href: 'https://uns.ac.id/en/about-uns/university-profile',
    },
    {
      label: 'Daftar Program Studi dan Akreditasi UNS',
      href: 'https://uns.ac.id/id/informasi-akademik/daftar-program-studi',
    },
    {
      label: 'Fakultas, Sekolah Vokasi, dan Pascasarjana UNS',
      href: 'https://uns.ac.id/id/informasi-akademik/fakultas',
    },
    {
      label: 'SPMB UNS — Program Studi dan Daya Tampung Sarjana',
      href: 'https://spmb.uns.ac.id/portofolio-riwayat/jenjang?jenjang=s1',
    },
    {
      label: 'SPMB UNS — Program Studi dan Daya Tampung Vokasi',
      href: 'https://spmb.uns.ac.id/portofolio-riwayat/jenjang?jenjang=d',
    },
  ],
}

export default unsDossier
