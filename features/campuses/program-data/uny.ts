type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

export type UnyProgramDossier = {
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const group = (faculty: string, level: 'S1' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})

const unyDossier: UnyProgramDossier = {
  note:
    'Jelajahi program S1 dan D4 berdasarkan fakultas. Program D4 dikelompokkan menurut lokasi kampus.',
  groups: [
    group(
      'Fakultas Ilmu Pendidikan',
      'S1',
      'Manajemen Pendidikan | Pendidikan Luar Sekolah | Pendidikan Luar Biasa | Bimbingan dan Konseling | Teknologi Pendidikan | Pendidikan Guru Sekolah Dasar | Kebijakan Pendidikan | Pendidikan Guru Pendidikan Anak Usia Dini',
    ),
    group(
      'Fakultas Bahasa, Seni, dan Budaya',
      'S1',
      'Pendidikan Bahasa dan Sastra Indonesia | Pendidikan Bahasa Inggris | Pendidikan Bahasa Jerman | Pendidikan Bahasa Perancis | Pendidikan Bahasa Jawa | Pendidikan Seni Rupa | Pendidikan Kriya | Pendidikan Seni Musik | Pendidikan Seni Tari | Sastra Indonesia | Sastra Inggris | Desain Komunikasi Visual',
    ),
    group(
      'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      'S1',
      'Pendidikan Matematika | Pendidikan Fisika | Pendidikan Kimia | Pendidikan Biologi | Pendidikan Ilmu Pengetahuan Alam | Matematika | Fisika | Kimia | Biologi | Statistika',
    ),
    group(
      'Fakultas Ilmu Sosial dan Ilmu Politik',
      'S1',
      'Pendidikan Pancasila dan Kewarganegaraan | Pendidikan Geografi | Pendidikan Sejarah | Ilmu Sejarah | Pendidikan Sosiologi | Pendidikan Ilmu Pengetahuan Sosial | Administrasi Publik | Ilmu Komunikasi | Pariwisata | Ilmu Politik | Pendidikan Agama Islam',
    ),
    group(
      'Fakultas Teknik',
      'S1',
      'Pendidikan Teknik Elektro | Pendidikan Teknik Elektronika | Pendidikan Teknik Mesin | Pendidikan Teknik Otomotif | Pendidikan Teknik Sipil dan Perencanaan | Pendidikan Teknik Boga | Pendidikan Teknik Busana | Pendidikan Teknik Mekatronika | Pendidikan Teknik Informatika | Teknik Elektro | Teknologi Informasi | Teknik Manufaktur | Teknik Sipil | Teknik Industri | Arsitektur',
    ),
    group(
      'Fakultas Ilmu Ke Olahragaan dan Kesehatan',
      'S1',
      'Pendidikan Jasmani, Kesehatan, dan Rekreasi | Pendidikan Kepelatihan Olahraga | Ilmu Keolahragaan | Pendidikan Jasmani Sekolah Dasar',
    ),
    group(
      'Fakultas Ekonomi dan Bisnis',
      'S1',
      'Pendidikan Administrasi Perkantoran | Pendidikan Akuntansi | Pendidikan Ekonomi | Manajemen | Akuntansi',
    ),
    group('Fakultas Psikologi', 'S1', 'Psikologi'),
    group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
    group('Fakultas Kedokteran', 'S1', 'Kedokteran'),
    group(
      'Fakultas Vokasi — Kampus Semanu, Gunungkidul',
      'D4',
      'Teknik Elektronika | Tata Boga | Tata Busana | Akuntansi | Manajemen Pemasaran | Administrasi Perkantoran',
    ),
    group(
      'Fakultas Vokasi — Kampus Wates, Kulon Progo',
      'D4',
      'Teknik Elektro | Teknik Mesin | Mesin Otomotif | Teknik Sipil | Tata Rias dan Kecantikan | Pengobatan Tradisional Indonesia | Promosi Kesehatan | Pengelolaan Usaha Rekreasi',
    ),
  ],
  sources: [
    {
      label: 'UNY — Sejarah kampus',
      href: 'https://www.uny.ac.id/id/sejarah-uny',
    },
    {
      label: 'UNY — Daftar fakultas dan Sekolah Pascasarjana',
      href: 'https://www.uny.ac.id/id/fakultas-dan-sekolah-pascasarjana',
    },
    {
      label: 'PMB UNY 2026 — Daya tampung dan prodi S1',
      href: 'https://pmb.uny.ac.id/program-sarjana/daya-tampung',
    },
    {
      label: 'PMB UNY 2026 — Daya tampung dan prodi D4 (Fakultas Vokasi)',
      href: 'https://pmb.uny.ac.id/program-sarjana-terapan/daya-tampung',
    },
    {
      label: 'PMB UNY — Informasi penerimaan mahasiswa baru',
      href: 'https://pmb.uny.ac.id/program/home',
    },
  ],
}

export default unyDossier
