import ipb from './program-data/ipb'
import itb from './program-data/itb'
import polije from './program-data/polije'
import poltekkes from './program-data/poltekkes'
import telU from './program-data/tel-u'
import ugm from './program-data/ugm'
import ui from './program-data/ui'
import uinsuka from './program-data/uinsuka'
import unej from './program-data/unej'
import unpad from './program-data/unpad'
import uns from './program-data/uns'
import uny from './program-data/uny'

type ProgramGroup = { faculty: string; programs: readonly string[] }
type Source = { label: string; href: string }
type ResearchedDossier = {
  summary: string
  note: string
  groups: readonly ProgramGroup[]
  sources: readonly Source[]
}

const source = (label: string, href: string): Source => ({ label, href })
const profile = (href: string) => source('Sejarah kampus', href)
const group = (faculty: string, level: 'S1' | 'D2' | 'D3' | 'D4', names: string): ProgramGroup => ({
  faculty,
  programs: names.split(' | ').map((name) => `${level} ${name}`),
})
const combine = (faculty: string, ...groups: ProgramGroup[]): ProgramGroup => ({
  faculty,
  programs: groups.flatMap(({ programs }) => programs),
})

export const researchedDossiers: Readonly<Record<string, ResearchedDossier | undefined>> = {
  ipb,
  itb,
  polije,
  poltekkes,
  'tel-u': telU,
  ugm,
  ui,
  uinsuka,
  unej,
  unpad,
  uns,
  uny,
  unesa: {
    summary: 'Universitas Negeri Surabaya (UNESA) berawal dari kursus pendidikan guru pada 1950-an, menjadi IKIP Surabaya pada 1964, dan berstatus universitas sejak 1999. Kini UNESA menawarkan program S1 kependidikan dan nonkependidikan serta Sarjana Terapan (D4). Selain di Surabaya, UNESA membuka pilihan S1 di Kampus Magetan, antara lain Pendidikan Guru Sekolah Dasar, Ilmu Hukum, dan Manajemen.',
    note: 'Rujukan penerimaan 2026. Pilihan di Kampus Magetan ditampilkan terpisah dari Surabaya. Cek laman admisi untuk pembaruan.',
    sources: [
      profile('https://unesa.ac.id/page/tentang-unesa/sejarah'),
      source('Daya tampung UNESA 2026', 'https://admisi.unesa.ac.id/page/daya-tampung-unesa-2026'),
      source('Kampus UNESA Magetan', 'https://kampusunesamagetan.unesa.ac.id/'),
    ],
    groups: [
      group('Fakultas Bahasa dan Seni', 'S1', 'Desain Komunikasi Visual | Film dan Animasi | Musik | Pendidikan Bahasa dan Sastra Indonesia | Pendidikan Bahasa dan Sastra Jawa | Pendidikan Bahasa Inggris | Pendidikan Bahasa Jepang | Pendidikan Bahasa Jerman | Pendidikan Bahasa Mandarin | Pendidikan Seni Drama, Tari, dan Musik | Pendidikan Seni Rupa | Sastra Indonesia | Sastra Inggris | Sastra Jerman | Seni Rupa Murni'),
      group('Fakultas Ekonomika dan Bisnis', 'S1', 'Akuntansi | Bisnis Digital | Ekonomi | Ekonomi Islam | Manajemen | Pendidikan Administrasi Perkantoran | Pendidikan Akuntansi | Pendidikan Bisnis | Pendidikan Ekonomi'),
      group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
      group('Fakultas Ilmu Keolahragaan dan Kesehatan', 'S1', 'Gizi | Ilmu Keolahragaan | Manajemen Olahraga | Masase | Pendidikan Jasmani, Kesehatan, dan Rekreasi | Pendidikan Kepelatihan Olahraga'),
      group('Fakultas Ilmu Pendidikan', 'S1', 'Bimbingan dan Konseling | Manajemen Pendidikan | Pendidikan Guru Pendidikan Anak Usia Dini | Pendidikan Guru Sekolah Dasar | Pendidikan Luar Biasa | Pendidikan Luar Sekolah | Teknologi Pendidikan'),
      group('Fakultas Ilmu Sosial dan Ilmu Politik', 'S1', 'Hubungan Internasional | Ilmu Administrasi Negara | Ilmu Komunikasi | Ilmu Politik | Pendidikan Geografi | Pendidikan IPS | Pendidikan Pancasila dan Kewarganegaraan | Pendidikan Sejarah | Sains Informasi Geografi | Sosiologi'),
      group('Fakultas Kedokteran', 'S1', 'Fisioterapi | Kebidanan | Kedokteran | Kedokteran Gigi | Keperawatan'),
      group('Fakultas Ketahanan Pangan', 'S1', 'Agribisnis Digital | Akuakultur | Biosains Hewan | Bioteknologi | Teknologi Pangan dan Hasil Pertanian'),
      group('Fakultas Matematika dan Ilmu Pengetahuan Alam', 'S1', 'Biologi | Fisika | Geofisika | Kecerdasan Artifisial | Kimia | Matematika | Pendidikan Biologi | Pendidikan Fisika | Pendidikan Ilmu Pengetahuan Alam | Pendidikan Kimia | Pendidikan Matematika | Sains Aktuaria | Sains Data'),
      group('Fakultas Psikologi', 'S1', 'Psikologi'),
      group('Fakultas Teknik', 'S1', 'Pariwisata | Pendidikan Tata Boga | Pendidikan Tata Busana | Pendidikan Tata Rias | Pendidikan Teknik Bangunan | Pendidikan Teknik Elektro | Pendidikan Teknik Mesin | Pendidikan Teknologi Informasi | Pendidikan Vokasional Teknologi Otomotif | Perencanaan Wilayah dan Kota | Sistem Informasi | Teknik Elektro | Teknik Informatika | Teknik Mesin | Teknik Metalurgi | Teknik Pertambangan | Teknik Sipil'),
      group('Fakultas Vokasi', 'D4', 'Administrasi Negara | Analisis Performa Olahraga | Arsitektur Bangunan Gedung | Desain Grafis | Kepelatihan Olahraga | Manajemen Informatika | Produksi Media | Rekayasa Multimedia Edukasi Digital | Tata Boga | Tata Busana | Teknik Listrik | Teknik Mesin | Teknik Sipil | Teknologi Rekayasa Otomotif | Transportasi'),
      group('Kampus Magetan (PSDKU)', 'S1', 'Akuntansi | Bimbingan dan Konseling | Ilmu Administrasi Negara | Ilmu Hukum | Ilmu Komunikasi | Manajemen | Pendidikan Bahasa dan Sastra Indonesia | Pendidikan Guru Sekolah Dasar | Pendidikan Jasmani, Kesehatan, dan Rekreasi | Pendidikan Kepelatihan Olahraga | Pendidikan Matematika | Pendidikan Tata Rias | Pendidikan Guru Pendidikan Anak Usia Dini | Sastra Inggris | Teknologi Pendidikan'),
    ],
  },
  its: {
    summary: 'Institut Teknologi Sepuluh Nopember (ITS) berawal dari Perguruan Teknik 10 Nopember Surabaya, yang piagam pendiriannya ditandatangani Presiden Soekarno pada 10 November 1957. Berpusat di Sukolilo, Surabaya, ITS kini menawarkan program sarjana dan sarjana terapan. Bidang kelautan sudah menjadi bagian dari kampus sejak pembentukan Fakultas Teknik Perkapalan pada 1961.',
    note: 'Rujukan penerimaan 2026. Pilihan kelas internasional dan joint degree dapat berbeda menurut jalur masuk.',
    sources: [
      profile('https://its.ac.id/sejarah'),
      source('Program studi SNBP ITS', 'https://www.its.ac.id/admission/snbp/'),
      source('Seleksi Mandiri ITS (FLAT)', 'https://www.its.ac.id/admission/smits-flat/'),
    ],
    groups: [
      group('Fakultas Sains dan Analitika Data', 'S1', 'Fisika | Matematika | Statistika | Kimia | Biologi | Sains Aktuaria | Sains Analitik dan Instrumentasi Kimia | Sains Data | Bioteknologi'),
      group('Fakultas Teknologi Industri dan Rekayasa Sistem', 'S1', 'Teknik Mesin | Teknik Kimia | Teknik Fisika | Teknik Industri | Teknik Material | Teknik Pangan | Rekayasa Keselamatan Proses'),
      group('Fakultas Teknik Sipil, Perencanaan, dan Kebumian', 'S1', 'Teknik Sipil | Arsitektur | Teknik Lingkungan | Perencanaan Wilayah dan Kota | Teknik Geomatika | Teknik Geofisika | Teknik Pertambangan'),
      group('Fakultas Teknologi Kelautan', 'S1', 'Teknik Perkapalan | Teknik Sistem Perkapalan | Teknik Sistem Perkapalan (Joint Degree) | Teknik Kelautan | Teknik Transportasi Laut | Teknik Lepas Pantai'),
      group('Fakultas Teknologi Elektro dan Informatika Cerdas', 'S1', 'Teknik Elektro | Teknik Biomedik | Teknik Komputer | Teknik Informatika | Sistem Informasi | Teknologi Informasi | Teknik Telekomunikasi | Inovasi Digital | Rekayasa Perangkat Lunak | Rekayasa Kecerdasan Artifisial'),
      group('Fakultas Kedokteran dan Kesehatan', 'S1', 'Teknologi Kedokteran | Kedokteran'),
      group('Fakultas Desain Kreatif dan Bisnis Digital', 'S1', 'Desain Produk Industri | Desain Interior | Desain Komunikasi Visual | Manajemen Bisnis | Studi Pembangunan | Bisnis Digital | Sains Komunikasi'),
      group('Fakultas Vokasi', 'D4', 'Teknik Sipil | Teknologi Rekayasa Konstruksi Bangunan Air | Teknologi Rekayasa Manufaktur | Teknologi Rekayasa Konversi Energi | Teknologi Rekayasa Otomasi | Teknologi Rekayasa Kimia Industri | Teknologi Rekayasa Instrumentasi | Statistika Bisnis | Analitika Logistik Terapan'),
    ],
  },
  uinsa: {
    summary: 'Universitas Islam Negeri Sunan Ampel Surabaya (UINSA) berawal dari IAIN Cabang Surabaya pada 1961, menjadi IAIN Sunan Ampel pada 1965, dan beralih status menjadi universitas pada 2013. UINSA memiliki Kampus Ahmad Yani dan Kampus Gunung Anyar. Melalui pendekatan Integrated Twin Towers, kampus ini mengembangkan studi keislaman dan disiplin lain, dengan pilihan seperti Ilmu Falak, Teknik Lingkungan, dan Kedokteran.',
    note: 'Rujukan brosur penerimaan 2026 dan katalog PTKIN 2027. Pilihan prodi berbeda antara jalur SPAN/UM-PTKIN dan SNBP/SNBT; cek jalur yang sesuai di laman PMB.',
    sources: [
      profile('https://uinsa.ac.id/sejarah'),
      source('Penerimaan mahasiswa baru UINSA', 'https://pmb.uinsa.ac.id/'),
      source('Daftar program studi UINSA', 'https://uinsa.ac.id/program-studi'),
      source('Brosur SPAN-PTKIN dan UM-PTKIN', 'https://drive.google.com/file/d/1UOXveGQ_4AmFpLoEZJUKCPJgaqQakV02/view'),
      source('Brosur SNBP dan SNBT', 'https://drive.google.com/file/d/1UXUNIMJZqUlUtzNFjYiRd_Z4IWeWbJDP/view'),
    ],
    groups: [
      group('Fakultas Adab dan Humaniora', 'S1', 'Bahasa dan Sastra Arab | Sejarah Peradaban Islam | Sastra Inggris | Sastra Indonesia'),
      group('Fakultas Dakwah dan Komunikasi', 'S1', 'Komunikasi dan Penyiaran Islam | Manajemen Dakwah | Pengembangan Masyarakat Islam | Bimbingan Konseling Islam | Ilmu Komunikasi'),
      group('Fakultas Syariah dan Hukum', 'S1', "Hukum Tata Negara (Siyasah) | Hukum Pidana Islam (Jinayah) | Perbandingan Mazhab | Hukum Keluarga Islam (Ahwal Syakhshiyyah) | Hukum Ekonomi Syariah (Mu'amalah) | Ilmu Falak | Hukum"),
      group('Fakultas Tarbiyah dan Keguruan', 'S1', 'Pendidikan Agama Islam | Manajemen Pendidikan Islam | Pendidikan Bahasa Arab | Pendidikan Guru Madrasah Ibtidaiyah | Pendidikan Islam Anak Usia Dini | Pendidikan Bahasa Inggris | Pendidikan Matematika | Pendidikan Ilmu Pengetahuan Alam'),
      group('Fakultas Ushuluddin dan Filsafat', 'S1', "Aqidah dan Filsafat Islam | Studi Agama-Agama | Tasawuf dan Psikoterapi | Ilmu Al-Qur'an dan Tafsir | Ilmu Hadis | Pemikiran Politik Islam"),
      combine('Fakultas Ekonomi dan Bisnis Islam',
        group('', 'S1', 'Ekonomi Syariah | Manajemen Zakat dan Wakaf | Manajemen | Akuntansi | Ilmu Ekonomi'),
        group('', 'D4', 'Manajemen Industri Halal'),
      ),
      group('Fakultas Sains dan Teknologi', 'S1', 'Biologi | Matematika | Arsitektur | Ilmu Kelautan | Teknik Lingkungan | Sistem Informasi | Teknik Sipil'),
      group('Fakultas Ilmu Sosial dan Ilmu Politik', 'S1', 'Sosiologi | Ilmu Politik | Hubungan Internasional'),
      group('Fakultas Psikologi dan Kesehatan', 'S1', 'Psikologi | Gizi'),
      group('Fakultas Kedokteran', 'S1', 'Kedokteran'),
    ],
  },
  ub: {
    summary: 'Universitas Brawijaya (UB) berawal dari universitas kotapraja di Malang pada 1957 dan resmi menjadi perguruan tinggi negeri pada 5 Januari 1963. Selain program sarjana di Malang, UB menyelenggarakan program D3 dan D4 melalui Fakultas Vokasi serta membuka pilihan S1 di Kampus Kota Kediri, antara lain Agribisnis, Peternakan, dan Akuakultur.',
    note: 'Rujukan katalog akademik dan penerimaan 2026/2027. Tidak semua prodi tersedia di setiap jalur, termasuk beberapa D4 baru yang dibuka melalui Seleksi Mandiri UB.',
    sources: [
      profile('https://www.ub.ac.id/id/about/history'),
      source('Peraturan Rektor UB No. 91 Tahun 2026 (PDF)', 'https://divisihukum.ub.ac.id/storage/file/mQ265tEPyTkSVIZNdFhf.pdf'),
      source('Daya tampung SNBT UB', 'https://selma.ub.ac.id/seleksi-masuk-nasional-tes/'),
      source('Seleksi Mandiri UB', 'https://selma.ub.ac.id/smub-nilai-rapor/'),
    ],
    groups: [
      group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
      group('Fakultas Ekonomi dan Bisnis', 'S1', 'Ekonomi Pembangunan | Ekonomi Islam | Ekonomi, Keuangan dan Perbankan | Manajemen | Kewirausahaan | Akuntansi'),
      group('Fakultas Ilmu Administrasi', 'S1', 'Administrasi Bisnis | Pariwisata | Perpajakan | Administrasi Publik | Ilmu Perpustakaan | Administrasi Pendidikan'),
      group('Fakultas Bio-Industri Pertanian dan Kehutanan', 'S1', 'Agribisnis | Agroekoteknologi | Kehutanan'),
      group('Fakultas Sains dan Teknologi Peternakan', 'S1', 'Peternakan | Industri Peternakan Cerdas'),
      group('Fakultas Teknik', 'S1', 'Teknik Sipil | Teknik Mesin | Teknik Elektro | Teknik Pengairan | Arsitektur | Perencanaan Wilayah dan Kota | Teknik Industri | Teknik Kimia'),
      group('Fakultas Kedokteran', 'S1', 'Kedokteran | Farmasi | Kebidanan'),
      group('Fakultas Perikanan dan Ilmu Kelautan', 'S1', 'Manajemen Sumberdaya Perairan | Teknologi Hasil Perikanan | Budidaya Perairan | Pemanfaatan Sumberdaya Perikanan | Ilmu Kelautan | Agrobisnis Perikanan'),
      group('Fakultas Sains, Teknologi, dan Matematika', 'S1', 'Biologi | Bioinformatika | Kimia | Fisika | Instrumentasi | Teknik Geofisika | Matematika | Ilmu Aktuaria | Statistika | Sains Data'),
      group('Fakultas Teknologi Agroindustri dan Biosistem', 'S1', 'Ilmu dan Teknologi Pangan | Bioteknologi | Teknik Pertanian dan Biosistem | Teknik Bioproses | Teknik Lingkungan | Teknologi Industri Pertanian'),
      group('Fakultas Ilmu Sosial dan Ilmu Politik', 'S1', 'Sosiologi | Ilmu Komunikasi | Psikologi | Hubungan Internasional | Ilmu Politik | Ilmu Pemerintahan'),
      group('Fakultas Ilmu Budaya', 'S1', 'Sastra Inggris | Sastra Jepang | Bahasa dan Sastra Perancis | Sastra Cina | Pendidikan Bahasa dan Sastra Indonesia | Pendidikan Bahasa Inggris | Pendidikan Bahasa Jepang | Seni Rupa Murni | Antropologi'),
      group('Fakultas Kedokteran Hewan', 'S1', 'Pendidikan Dokter Hewan'),
      group('Fakultas Ilmu Komputer', 'S1', 'Teknik Informatika | Teknik Komputer | Sistem Informasi | Pendidikan Teknologi Informasi | Teknologi Informasi'),
      group('Fakultas Kedokteran Gigi', 'S1', 'Kedokteran Gigi'),
      group('Fakultas Ilmu Kesehatan', 'S1', 'Ilmu Keperawatan | Ilmu Gizi'),
      combine('Fakultas Vokasi',
        group('', 'D3', 'Administrasi Bisnis | Keuangan dan Perbankan | Teknologi Informasi'),
        group('', 'D4', 'Manajemen Perhotelan | Bisnis Jasa Makanan | Pemasaran Digital | Penilaian Properti dan Bisnis | Perbankan dan Keuangan Digital | Desain Grafis | Teknologi Rekayasa Perangkat Lunak'),
      ),
      group('Kampus Kota Kediri (PSDKU)', 'S1', 'Agroekoteknologi | Agribisnis | Peternakan | Akuakultur | Sosial Ekonomi Perikanan'),
    ],
  },
  polinema: {
    summary: 'Politeknik Negeri Malang (Polinema) berawal dari program diploma teknik Universitas Brawijaya pada 1979 dan berdiri sebagai politeknik mandiri pada 2004. Kampus ini berfokus pada pendidikan vokasi, dengan sekitar 60 persen pembelajaran praktik pada program Sarjana Terapan. Selain kampus utama di Malang, Polinema menyelenggarakan program studi di Kediri, Lumajang, dan Pamekasan.',
    note: 'Rujukan penerimaan 2026 dan katalog jurusan. D2 Pengembangan Piranti Lunak Situs merupakan jalur cepat berbasis kemitraan SMK. D3 Manajemen Informatika dan D3 Bahasa Inggris di kampus utama tercantum di katalog, tetapi belum terkonfirmasi di daftar penerimaan 2026 yang dirujuk.',
    sources: [
      profile('https://www.polinema.ac.id/profil/sejarah-singkat/'),
      source('Pendidikan Sarjana Terapan', 'https://www.polinema.ac.id/akademik/mahasiswa/program-sarjana/'),
      source('Pendidikan Diploma', 'https://www.polinema.ac.id/akademik/mahasiswa/program-diploma/'),
      source('Arsip penerimaan Polinema 2026', 'https://spmb.polinema.ac.id/arsip/pendaftaran_2026'),
      source('Program di luar kampus utama', 'https://www.polinema.ac.id/jurusan/psdku/'),
    ],
    groups: [
      combine('Jurusan Teknik Sipil',
        group('', 'D3', 'Teknik Sipil | Teknologi Konstruksi Jalan, Jembatan, dan Bangunan Air | Teknologi Pertambangan'),
        group('', 'D4', 'Manajemen Rekayasa Konstruksi | Teknologi Rekayasa Konstruksi Jalan dan Jembatan'),
      ),
      combine('Jurusan Teknik Mesin',
        group('', 'D3', 'Teknik Mesin | Teknologi Pemeliharaan Pesawat Udara'),
        group('', 'D4', 'Teknik Otomotif Elektronik | Teknik Mesin Produksi dan Perawatan'),
      ),
      combine('Jurusan Teknik Elektro',
        group('', 'D3', 'Teknik Elektronika | Teknik Listrik | Teknik Telekomunikasi'),
        group('', 'D4', 'Teknik Elektronika | Sistem Kelistrikan | Teknik Jaringan Telekomunikasi Digital'),
      ),
      combine('Jurusan Teknik Kimia',
        group('', 'D3', 'Teknik Kimia'),
        group('', 'D4', 'Teknologi Kimia Industri'),
      ),
      combine('Jurusan Teknologi Informasi',
        group('', 'D2', 'Pengembangan Piranti Lunak Situs'),
        group('', 'D4', 'Sistem Informasi Bisnis | Teknik Informatika'),
      ),
      combine('Jurusan Akuntansi',
        group('', 'D3', 'Akuntansi'),
        group('', 'D4', 'Akuntansi Manajemen | Keuangan'),
      ),
      combine('Jurusan Administrasi Niaga',
        group('', 'D3', 'Administrasi Bisnis'),
        group('', 'D4', 'Manajemen Pemasaran | Bahasa Inggris untuk Komunikasi Bisnis dan Profesional | Pengelolaan Arsip dan Rekaman Informasi | Usaha Perjalanan Wisata | Bahasa Inggris untuk Industri Pariwisata'),
      ),
      combine('PSDKU Kediri',
        group('', 'D3', 'Teknik Mesin | Akuntansi | Manajemen Informatika'),
        group('', 'D4', 'Teknik Elektronika | Teknik Mesin Produksi dan Perawatan | Keuangan'),
      ),
      combine('PSDKU Lumajang',
        group('', 'D3', 'Teknologi Sipil | Akuntansi | Teknologi Informasi'),
        group('', 'D4', 'Teknologi Rekayasa Otomotif'),
      ),
      combine('PSDKU Pamekasan',
        group('', 'D3', 'Manajemen Informatika'),
        group('', 'D4', 'Teknik Otomotif Elektronik | Akuntansi Manajemen'),
      ),
    ],
  },
  uinma: {
    summary: 'Universitas Islam Negeri Maulana Malik Ibrahim Malang bermula dari Fakultas Tarbiyah yang diresmikan pada 1961, kemudian menjadi STAIN Malang pada 1997 dan berstatus universitas sejak 2004. Kampus ini mengintegrasikan ilmu pengetahuan dan studi Islam, serta mewajibkan mahasiswa baru mengikuti program ma’had selama satu tahun.',
    note: 'Rujukan penerimaan 2026 dan katalog PMB. Ekonomi Syariah serta Manajemen Haji dan Umrah tercantum sebagai prodi baru; jadwal penerimaannya belum terkonfirmasi. Pengelompokan fakultas mengikuti katalog PMB.',
    sources: [
      profile('https://pmb.uin-malang.ac.id/sejarah-universitas-islam-negeri-maulana-malik-ibrahim-malang'),
      source('Profil UIN Malang', 'https://io.uin-malang.ac.id/about-maliki-islamic-university-malang-2'),
      source('Katalog program studi PMB', 'https://pmb.uin-malang.ac.id/program-studi'),
      source('Pengumuman dua prodi baru', 'https://fe.uin-malang.ac.id/dua-program-studi-baru-resmi-hadir-fe-uin-malang-terima-sk-izin-penyelenggaraan-ekonomi-syariah-dan-manajemen-haji-dan-umrah'),
    ],
    groups: [
      group('Fakultas Tarbiyah dan Ilmu Keguruan', 'S1', 'Pendidikan Agama Islam | Pendidikan Ilmu Pengetahuan Sosial | Pendidikan Bahasa Arab | Pendidikan Guru Madrasah Ibtidaiyah | Pendidikan Islam Anak Usia Dini | Manajemen Pendidikan Islam | Tadris Bahasa Inggris | Tadris Matematika'),
      group('Fakultas Syariah', 'S1', "Hukum Keluarga Islam (Ahwal Syakhshiyah) | Hukum Ekonomi Syariah (Mu'amalah) | Hukum Tata Negara"),
      group('Fakultas Humaniora', 'S1', 'Bahasa dan Sastra Arab | Sastra Inggris'),
      group('Fakultas Psikologi', 'S1', 'Psikologi'),
      group('Fakultas Ekonomi', 'S1', 'Manajemen | Akuntansi | Perbankan Syariah | Ekonomi Syariah (prodi baru) | Manajemen Haji dan Umrah (prodi baru)'),
      group('Fakultas Sains dan Teknologi', 'S1', 'Matematika | Biologi | Kimia | Fisika | Teknik Informatika | Teknik Arsitektur | Perpustakaan dan Sains Informasi'),
      group('Fakultas Kedokteran dan Ilmu Kesehatan', 'S1', 'Pendidikan Dokter | Farmasi'),
      group('Fakultas Teknik', 'S1', 'Teknik Sipil | Teknik Elektro | Teknik Mesin | Teknik Lingkungan'),
      group('Fakultas Ushuluddin dan Studi Islam', 'S1', "Ilmu Al-Qur'an dan Tafsir | Ilmu Hadis"),
    ],
  },
  um: {
    summary: 'Universitas Negeri Malang (UM) berawal dari Perguruan Tinggi Pendidikan Guru (PTPG) Malang yang diresmikan pada 18 Oktober 1954. Setelah berkembang menjadi IKIP Malang, kampus ini berstatus universitas sejak 1999. Kini UM menawarkan program kependidikan dan nonkependidikan, serta Sarjana Terapan di bidang seperti teknologi rekayasa, animasi, dan tata boga.',
    note: 'Rujukan penerimaan 2026. S1 Pendidikan Guru Sekolah Dasar juga diselenggarakan di Kampus III Blitar. Pendidikan Agama Islam dan Pendidikan Bahasa Mandarin Joint Degree tercantum di katalog, tetapi tidak tercantum di tabel daya tampung 2026.',
    sources: [
      profile('https://um.ac.id/profil/sejarah/'),
      source('Daftar penerimaan Sarjana dan Sarjana Terapan', 'https://seleksi.um.ac.id/sarjana-dan-terapan'),
      source('Prospektus UM 2026 (PDF)', 'https://um.ac.id/wp-content/uploads/2026/10/PROSPEKTUS-2026_INDONESIA.pdf'),
      source('Kampus III Blitar', 'https://pakb.um.ac.id/'),
    ],
    groups: [
      group('Fakultas Ilmu Pendidikan', 'S1', 'Bimbingan dan Konseling | Teknologi Pendidikan | Manajemen Pendidikan | Pendidikan Nonformal | Pendidikan Guru Sekolah Dasar | Pendidikan Guru Pendidikan Anak Usia Dini | Pendidikan Khusus'),
      group('Fakultas Sastra', 'S1', 'Pendidikan Bahasa, Sastra Indonesia dan Daerah | Bahasa dan Sastra Indonesia | Ilmu Perpustakaan | Pendidikan Bahasa Inggris | Bahasa dan Sastra Inggris | Pendidikan Bahasa Arab | Pendidikan Bahasa Jerman | Pendidikan Bahasa Mandarin | Pendidikan Seni Rupa | Pendidikan Seni Pertunjukan | Desain Komunikasi Visual'),
      group('Fakultas Matematika dan Ilmu Pengetahuan Alam', 'S1', 'Pendidikan Matematika | Matematika | Sains Aktuaria | Pendidikan Fisika | Fisika | Pendidikan Kimia | Kimia | Pendidikan Biologi | Biologi | Bioteknologi | Gizi | Pendidikan Ilmu Pengetahuan Alam'),
      group('Fakultas Ekonomi dan Bisnis', 'S1', 'Pendidikan Bisnis | Pendidikan Administrasi Perkantoran | Manajemen | Pendidikan Akuntansi | Akuntansi | Pendidikan Ekonomi | Ekonomi Pembangunan'),
      group('Fakultas Teknik', 'S1', 'Pendidikan Teknik Otomotif | Pendidikan Teknik Mesin | Teknik Mesin | Teknik Industri | Pendidikan Teknik Bangunan | Teknik Sipil | Arsitektur | Teknik Lingkungan | Pendidikan Teknik Informatika | Pendidikan Teknik Elektro | Teknik Informatika | Teknik Elektro | Pendidikan Tata Boga | Pendidikan Tata Busana'),
      group('Fakultas Ilmu Keolahragaan', 'S1', 'Pendidikan Jasmani, Kesehatan dan Rekreasi | Kesehatan Masyarakat | Ilmu Keolahragaan | Pendidikan Kepelatihan Olahraga'),
      group('Fakultas Ilmu Sosial', 'S1', 'Pendidikan Pancasila dan Kewarganegaraan | Hukum | Pendidikan Geografi | Geografi | Pendidikan Sejarah | Sejarah | Pendidikan Ilmu Pengetahuan Sosial | Pendidikan Sosiologi | Ilmu Komunikasi | Pariwisata'),
      group('Fakultas Psikologi', 'S1', 'Psikologi'),
      group('Fakultas Vokasi', 'D4', 'Teknologi Rekayasa Otomotif | Teknologi Rekayasa Manufaktur | Teknologi Rekayasa dan Pemeliharaan Bangunan Sipil | Teknologi Rekayasa Pembangkit Energi | Teknologi Rekayasa Sistem Elektronika | Akuntansi | Manajemen Pemasaran | Desain Mode | Tata Boga | Animasi | Perpustakaan Digital'),
      group('Fakultas Kedokteran', 'S1', 'Kedokteran | Keperawatan | Kebidanan'),
    ],
  },
  umj: {
    summary: 'Universitas Muhammadiyah Jember (Unmuh Jember) didirikan atas prakarsa warga Muhammadiyah Jember pada 1981 dan memperoleh izin pemerintah pada 1982. Kampus utamanya berada di Sumbersari, Jember, dengan kampus kedua di Genteng, Banyuwangi.',
    note: 'Rujukan pendaftaran 2027/2028 dan PDDikti. D3 Perhotelan tidak ditampilkan karena tercantum di formulir pendaftaran, tetapi berstatus tutup di PDDikti. Cek portal PMB untuk pilihan kelas dan lokasi.',
    sources: [
      profile('https://unmuhjember.ac.id/index.php/tentang/selayang-pandang/sejarah-universitas.html'),
      source('Fakultas dan prodi Unmuh Jember', 'https://pmb.unmuhjember.ac.id/fakultas-prodi'),
      source('Portal pendaftaran Unmuh Jember', 'https://pmbonline.unmuhjember.ac.id/'),
      source('Profil Unmuh Jember di PDDikti', 'https://pddikti.kemdiktisaintek.go.id/detail-pt/3B0E_Q545cikn5rUPQgf4pDFz29GpSBiMHU2z8OfZMDnO1-Qwry2Bdh4DBEps9eldQFndA=='),
    ],
    groups: [
      group('Fakultas Agama Islam', 'S1', 'Pendidikan Agama Islam | Ekonomi Syariah'),
      group('Fakultas Keguruan dan Ilmu Pendidikan', 'S1', 'Pendidikan Bahasa dan Sastra Indonesia | Pendidikan Bahasa Inggris | Pendidikan Biologi | Pendidikan Matematika | Pendidikan Guru Pendidikan Anak Usia Dini | Pendidikan Guru Sekolah Dasar | Pendidikan Jasmani'),
      group('Fakultas Ekonomi dan Bisnis', 'S1', 'Manajemen | Akuntansi | Bisnis Digital'),
      group('Fakultas Hukum', 'S1', 'Ilmu Hukum'),
      group('Fakultas Teknik', 'S1', 'Teknik Informatika | Sistem Informasi | Teknik Sipil | Teknik Mesin | Teknik Elektro | Teknik Lingkungan | Teknik Industri | Teknik Kimia'),
      combine('Fakultas Ilmu Kesehatan',
        group('', 'S1', 'Ilmu Keperawatan'),
        group('', 'D3', 'Keperawatan'),
      ),
      combine('Fakultas Ilmu Sosial dan Ilmu Politik',
        group('', 'S1', 'Ilmu Komunikasi | Ilmu Pemerintahan'),
        group('', 'D4', 'Pengelolaan Usaha Rekreasi'),
      ),
      group('Fakultas Pertanian', 'S1', 'Agribisnis | Agroteknologi | Teknologi Industri Pertanian'),
      group('Fakultas Psikologi', 'S1', 'Psikologi'),
    ],
  },
  uinkhas: {
    summary: 'Universitas Islam Negeri Kiai Haji Achmad Siddiq (UIN KHAS) Jember berawal dari Fakultas Tarbiyah yang berdiri pada 1965. Kampus ini berkembang menjadi STAIN Jember pada 1997, IAIN Jember pada 2014, dan UIN KHAS Jember pada 2021. Pilihan studinya mencakup bidang keislaman, pendidikan, hukum, dan ekonomi, serta prodi seperti Tadris Biologi dan Psikologi Islam.',
    note: 'Rujukan penerimaan kampus 2026/2027 serta katalog SPAN-PTKIN dan UM-PTKIN 2027. Cek laman jalur masuk untuk jadwal dan daya tampung.',
    sources: [
      profile('https://uinkhas.ac.id/sejarah-uin-khas-jember'),
      source('Katalog Sarjana UIN KHAS Jember', 'https://pmb.uinkhas.ac.id/page/detail/sarjana'),
      source('Katalog SPAN-PTKIN', 'https://span.ptkin.ac.id/program-studi'),
      source('Katalog UM-PTKIN', 'https://um.ptkin.ac.id/program-studi'),
    ],
    groups: [
      group('Fakultas Tarbiyah dan Ilmu Keguruan', 'S1', 'Pendidikan Agama Islam | Pendidikan Bahasa Arab | Manajemen Pendidikan Islam | Pendidikan Guru Madrasah Ibtidaiyah | Pendidikan Islam Anak Usia Dini | Tadris Bahasa Inggris | Tadris Matematika | Tadris Biologi | Tadris IPS | Tadris IPA'),
      group('Fakultas Syariah', 'S1', "Hukum Keluarga (Ahwal Syakhshiyyah) | Hukum Ekonomi Syariah (Mu'amalah) | Hukum Tata Negara (Siyasah) | Hukum Pidana Islam (Jinayah) | Hukum Bisnis"),
      group('Fakultas Dakwah', 'S1', 'Komunikasi dan Penyiaran Islam | Pengembangan Masyarakat Islam | Bimbingan dan Konseling Islam | Manajemen Dakwah | Psikologi Islam'),
      group('Fakultas Ekonomi dan Bisnis Islam', 'S1', 'Perbankan Syariah | Ekonomi Syariah | Akuntansi Syariah | Manajemen Zakat dan Wakaf | Manajemen Bisnis Syariah'),
      group('Fakultas Ushuluddin, Adab dan Humaniora', 'S1', "Ilmu Al-Qur'an dan Tafsir | Ilmu Hadis | Bahasa dan Sastra Arab | Sejarah Peradaban Islam | Ilmu Perpustakaan dan Informasi Islam"),
    ],
  },
}
