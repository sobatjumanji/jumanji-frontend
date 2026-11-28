type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UiProgramData = {
  summary: string
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const group = (faculty: string, level: 'S1' | 'D3' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})

const combine = (faculty: string, ...groups: ProgramGroup[]): ProgramGroup => ({
  faculty,
  programs: groups.flatMap(({ programs }) => programs),
})

const uiProgramData: UiProgramData = {
  summary:
    'Universitas Indonesia (UI) berawal dari Sekolah Dokter-Djawa yang didirikan pada 1849 di Batavia, kemudian berkembang menjadi STOVIA, dan resmi bernama Universitas Indonesia pada 2 Februari 1950. Kampus utamanya berada di Depok dengan lahan 320 hektar, sedangkan Fakultas Kedokteran, Kedokteran Gigi, dan program Pascasarjana tetap berada di Salemba, Jakarta. Kini UI menaungi 14 fakultas sarjana, Sekolah Pascasarjana Pembangunan Berkelanjutan, dan Sekolah Vokasi yang menyediakan pendidikan terapan jenjang D3 dan D4.',
  note:
    'Rujukan program sarjana dan vokasi UI serta tabel daya tampung penerimaan 2026. Program Sarjana Reguler, Program Sarjana Kelas Khusus Internasional, dan Program Vokasi punya daftar pilihan serta jalur masuk yang berbeda; jalur masuk sarjana reguler adalah SNBP, SNBT, PPKB, dan SIMAK UI, sedangkan kelas internasional dibuka lewat Talent Scouting dan SIMAK KKI. Daftar prodi di bawah mengikuti pengelompokan fakultas pada laman resmi UI, bukan urutan tabel daya tampung. Perhatikan bahwa Teknik Komputer (Fakultas Teknik) berbeda dari Ilmu Komputer (Fakultas Ilmu Komputer), dan Ilmu Aktuaria berada di Fakultas MIPA.',
  sources: [
    {
      label: 'Sejarah Universitas Indonesia',
      href: 'https://www.ui.ac.id/tentang-ui/sejarah-ui/',
    },
    {
      label: 'Program Sarjana UI',
      href: 'https://www.ui.ac.id/program-sarjana/',
    },
    {
      label: 'Program Vokasi UI (D3 dan D4)',
      href: 'https://www.ui.ac.id/program-vokasi/',
    },
    {
      label: 'Daftar Fakultas dan Sekolah UI',
      href: 'https://www.ui.ac.id/akademik/fakultas/',
    },
    {
      label: 'Program Studi Sekolah Vokasi UI',
      href: 'https://vokasi.ui.ac.id/web/profil/',
    },
    {
      label: 'Daya Tampung S1 Reguler dan Vokasi 2026 (SIMAK UI)',
      href: 'https://simak.ui.ac.id/daya-tampung-s1-reguler-vokasi-2026/',
    },
    {
      label: 'Program Vokasi SIMAK UI',
      href: 'https://simak.ui.ac.id/vokasi-2/',
    },
  ],
  groups: [
    group('Fakultas Kedokteran', 'S1', 'Pendidikan Dokter'),
    group('Fakultas Kedokteran Gigi', 'S1', 'Pendidikan Dokter Gigi'),
    group(
      'Fakultas Kesehatan Masyarakat',
      'S1',
      'Kesehatan Masyarakat | Gizi | Kesehatan Lingkungan | Keselamatan dan Kesehatan Kerja',
    ),
    group('Fakultas Ilmu Keperawatan', 'S1', 'Ilmu Keperawatan'),
    group('Fakultas Farmasi', 'S1', 'Farmasi'),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1',
      'Matematika | Fisika | Kimia | Biologi | Geografi | Geofisika | Geologi | Statistika | Aktuaria',
    ),
    group('Fakultas Ilmu Komputer', 'S1', 'Ilmu Komputer | Sistem Informasi | Kecerdasan Artifisial'),
    group(
      'Fakultas Teknik',
      'S1',
      'Teknik Sipil | Teknik Mesin | Teknik Elektro | Teknik Metalurgi dan Material | Arsitektur | Teknik Kimia | Teknik Industri | Teknik Perkapalan | Teknik Lingkungan | Teknik Komputer | Arsitektur Interior | Teknik Bioproses | Teknik Biomedik',
    ),
    group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
    group(
      'Fakultas Ekonomi dan Bisnis',
      'S1',
      'Ilmu Ekonomi | Manajemen | Akuntansi | Ekonomi Islam | Bisnis Islam',
    ),
    group(
      'Fakultas Ilmu Pengetahuan Budaya',
      'S1',
      'Bahasa dan Kebudayaan Korea | Sastra Belanda | Arkeologi | Ilmu Filsafat | Ilmu Perpustakaan | Ilmu Sejarah | Sastra Arab | Sastra Cina | Sastra Daerah untuk Sastra Jawa | Sastra Indonesia | Sastra Inggris | Sastra Jepang | Sastra Jerman | Sastra Perancis | Sastra Rusia',
    ),
    group('Fakultas Psikologi', 'S1', 'Psikologi'),
    group(
      'Fakultas Ilmu Sosial dan Ilmu Politik',
      'S1',
      'Ilmu Politik | Ilmu Komunikasi | Sosiologi | Antropologi Sosial | Ilmu Hubungan Internasional | Ilmu Kesejahteraan Sosial | Kriminologi',
    ),
    group(
      'Fakultas Ilmu Administrasi',
      'S1',
      'Ilmu Administrasi Negara | Ilmu Administrasi Niaga | Ilmu Administrasi Fiskal',
    ),
    combine(
      'Sekolah Vokasi UI',
      group(
        'Departemen Administrasi dan Bisnis Terapan',
        'D3',
        'Administrasi Asuransi dan Aktuaria | Administrasi Keuangan dan Perbankan | Administrasi Perkantoran | Administrasi Perpajakan | Akuntansi',
      ),
      group('Departemen Sosial Humaniora Terapan', 'D3', 'Hubungan Masyarakat | Penyiaran Multimedia | Periklanan Kreatif'),
      group('Departemen Kesehatan Terapan', 'D3', 'Administrasi Rumah Sakit'),
      group('Departemen Administrasi dan Bisnis Terapan', 'D4', 'Bisnis Kreatif'),
      group('Departemen Sosial Humaniora Terapan', 'D4', 'Produksi Media | Manajemen Bisnis Pariwisata | Manajemen Rekod dan Arsip'),
      group('Departemen Kesehatan Terapan', 'D4', 'Fisioterapi | Terapi Okupasi'),
    ),
  ],
}

export default uiProgramData
