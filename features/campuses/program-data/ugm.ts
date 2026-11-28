type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UgmProgramData = {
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

const ugmProgramData: UgmProgramData = {
  summary:
    'Universitas Gadjah Mada (UGM) adalah perguruan tinggi negeri pertama yang didirikan Pemerintah Republik Indonesia. UGM lahir dari gabungan Balai Perguruan Tinggi Gadjah Mada, Sekolah Tinggi Teknik, Akademi Ilmu Politik Yogyakarta, Balai Pendidikan Ahli Hukum Solo, dan Perguruan Tinggi Kedokteran Bagian Praklinis Klaten melalui Peraturan Pemerintah No. 23 Tahun 1949, dan tanggal 19 Desember 1949 ditetapkan sebagai hari ulang tahun UGM. Kampus utamanya berada di Bulaksumur, Depok, Sleman. Kini UGM menaungi 18 fakultas, Sekolah Pascasarjana, dan Sekolah Vokasi dengan lebih dari 290 program studi; jenjang sarjana dan sarjana terapan mencakup 71 program sarjana dan 22 program sarjana terapan yang diterima melalui jalur SNBP, SNBT, dan Seleksi Mandiri, ditambah program sarjana internasional (IUP) yang dibuka lewat jalur Talent Scouting, serta jalur Rekognisi Pembelajaran Lampau (RPL) bagi lulusan diploma.',
  note:
    'Rujukan penerimaan 2026 (tabel daya tampung program Sarjana dan Sarjana Terapan) dan daftar program studi pada halaman resmi setiap fakultas. Pengelompokan mengikuti fakultas di UGM, sedangkan nama prodi mengikuti penamaan resmi pada tabel daya tampung penerimaan 2026; sebagian prodi berbeda nama di halaman fakultas, misalnya Ilmu Hukum/Hukum, Teknik Sipil/Teknik Sipil dan Lingkungan, Sastra Jepang/Bahasa dan Kebudayaan Jepang, dan Sastra Jawa/Bahasa, Sastra, dan Budaya Jawa. Jenjang D3 di Sekolah Vokasi telah ditutup (15 prodi D3 ditutup pada 2022) sehingga yang aktif hanya Sarjana Terapan (D4). Program sarjana internasional (IUP) dibuka lewat jalur Talent Scouting dan seleksi tersendiri, terpisah dari SNBP/SNBT, dengan syarat bahasa Inggris seperti AcEPT atau TOEFL/IELTS. Daftar ini adalah pilihan program studi yang tersedia, bukan jaminan setiap prodi dibuka pada setiap jalur dan setiap tahun; cek tabel daya tampung dan kanal admisi resmi untuk pembaruan.',
  groups: [
    group('Fakultas Pertanian', 'S1', 'Agronomi | Akuakultur | Ekonomi Pertanian dan Agribisnis | Ilmu Tanah | Manajemen Sumberdaya Akuatik | Mikrobiologi Pertanian | Penyuluhan dan Komunikasi Pertanian | Proteksi Tanaman | Teknologi Hasil Perikanan'),
    group('Fakultas Teknologi Pertanian', 'S1', 'Teknik Pertanian | Teknologi Industri Pertanian | Teknologi Pangan dan Hasil Pertanian'),
    group('Fakultas Peternakan', 'S1', 'Ilmu dan Industri Peternakan'),
    group('Fakultas Biologi', 'S1', 'Biologi'),
    group('Fakultas Matematika dan Ilmu Pengetahuan Alam', 'S1', 'Elektronika dan Instrumentasi | Fisika | Geofisika | Ilmu Aktuaria | Ilmu Komputer | Kimia | Matematika | Statistika'),
    group('Fakultas Teknik', 'S1', 'Arsitektur | Perencanaan Wilayah dan Kota | Teknik Biomedis | Teknik Elektro | Teknik Fisika | Teknik Geodesi | Teknik Geologi | Teknik Industri | Teknik Infrastruktur Lingkungan | Teknik Kimia | Teknik Mesin | Teknik Nuklir | Teknik Sipil | Teknik Sumber Daya Air | Teknologi Informasi'),
    group('Fakultas Ekonomika dan Bisnis', 'S1', 'Akuntansi | Ilmu Ekonomi | Manajemen'),
    group('Fakultas Hukum', 'S1', 'Hukum'),
    group('Fakultas Psikologi', 'S1', 'Psikologi'),
    group('Fakultas Ilmu Budaya', 'S1', 'Antropologi Budaya | Arkeologi | Bahasa dan Kebudayaan Jepang | Bahasa dan Kebudayaan Korea | Bahasa dan Sastra Indonesia | Bahasa dan Sastra Prancis | Bahasa, Sastra, dan Budaya Jawa | Sastra Arab | Sastra Inggris | Pariwisata | Sejarah'),
    group('Fakultas Ilmu Sosial dan Ilmu Politik', 'S1', 'Ilmu Komunikasi | Ilmu Hubungan Internasional | Manajemen dan Kebijakan Publik | Pembangunan Sosial dan Kesejahteraan | Politik dan Pemerintahan | Sosiologi'),
    group('Fakultas Geografi', 'S1', 'Geografi Lingkungan | Kartografi dan Penginderaan Jauh | Pembangunan Wilayah'),
    group('Fakultas Filsafat', 'S1', 'Filsafat'),
    group('Fakultas Farmasi', 'S1', 'Farmasi'),
    group('Fakultas Kedokteran Gigi', 'S1', 'Higiene Gigi | Kedokteran Gigi'),
    group('Fakultas Kedokteran, Kesehatan Masyarakat, dan Keperawatan', 'S1', 'Gizi | Ilmu Keperawatan | Kedokteran'),
    group('Fakultas Kedokteran Hewan', 'S1', 'Kedokteran Hewan'),
    group('Fakultas Kehutanan', 'S1', 'Kehutanan'),
    group('Sekolah Vokasi', 'D4', 'Akuntansi Sektor Publik | Bahasa Inggris | Bahasa Jepang untuk Komunikasi Bisnis dan Profesional | Bisnis Perjalanan Wisata | Manajemen dan Penilaian Properti | Manajemen Informasi Kesehatan | Pembangunan Ekonomi Kewilayahan | Pengembangan Produk Agroindustri | Pengelolaan Arsip dan Rekaman Informasi | Pengelolaan Hutan | Perbankan | Sistem Informasi Geografis | Teknik Pengelolaan dan Pemeliharaan Infrastruktur Sipil | Teknik Pengelolaan dan Perawatan Alat Berat | Teknologi Rekayasa Elektro | Teknologi Rekayasa Instrumentasi dan Kontrol | Teknologi Rekayasa Internet | Teknologi Rekayasa Mesin | Teknologi Rekayasa Pelaksanaan Bangunan Sipil | Teknologi Rekayasa Perangkat Lunak | Teknologi Survei dan Pemetaan Dasar | Teknologi Veteriner'),
    group('Program Sarjana Internasional (IUP)', 'S1', 'Akuntansi | Biologi | Elektronika dan Instrumentasi | Farmasi | Fisika | Geografi Lingkungan | Hukum | Ilmu dan Industri Peternakan | Ilmu Ekonomi | Ilmu Hubungan Internasional | Ilmu Komputer | Ilmu Komunikasi | Kedokteran | Kedokteran Gigi | Kedokteran Hewan | Kimia | Manajemen | Manajemen dan Kebijakan Publik | Matematika | Perencanaan Wilayah dan Kota | Psikologi | Statistika | Teknik Biomedis | Teknik Geodesi | Teknik Geologi | Teknik Industri | Teknik Kimia | Teknik Mesin | Teknik Sipil | Teknologi Informasi'),
  ],
  sources: [
    source('Sejarah Universitas Gadjah Mada', 'https://ugm.ac.id/id/tentang-ugm/1356-sejarah'),
    source('Fakultas dan Sekolah UGM', 'https://ugm.ac.id/id/pendidikan'),
    source('Program Sarjana dan Sarjana Terapan UGM', 'https://admissions.ugm.ac.id/v26/program/sarjana-dan-sarjana-terapan/'),
    source('Daya Tampung Program Studi UGM 2026', 'https://admissions.ugm.ac.id/v26/pendaftaran-mahasiswa-baru-wni/sarjana-sarjana-terapan/daya-tampung/'),
    source('International Undergraduate Program (IUP) UGM', 'https://admissions.ugm.ac.id/v26/program/iup/'),
    source('Sekolah Vokasi UGM', 'https://ugm.ac.id/id/fakultas/sekolah-vokasi'),
    source('Rekognisi Pembelajaran Lampau Sekolah Vokasi UGM', 'https://sv.ugm.ac.id/rekognisi-pembelajaran-lampau-rpl'),
  ],
}

export default ugmProgramData
