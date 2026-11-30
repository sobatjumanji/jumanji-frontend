type ProgramGroup = { faculty: string; programs: string[] }
type Source = { label: string; href: string }

type ProgramDossier = {
  note: string
  groups: ProgramGroup[]
  sources: Source[]
}

const source = (label: string, href: string): Source => ({ label, href })

/**
 * Politeknik Kesehatan Kemenkes Malang (Polkesma).
 *
 * Rujukan: halaman resmi "Program Studi", "Sejarah", dan "Jurusan Kebidanan" Polkesma,
 * portal SPMB 2026/2027, serta situs Kampus 1 Jember. Daftar prodi mengikuti memorandum resmi
 * Polkesma (6 jurusan, 20 program studi per Tahun 2022) dan dicocokkan dengan halaman
 * program studi serta dokumen pengumuman SPMB 2026/2027.
 */
const poltekkesDossier: ProgramDossier = {
  note:
    'Jelajahi program vokasi dan profesi berdasarkan jurusan. Cek portal SPMB untuk prodi yang dibuka di tiap kampus.',
  groups: [
    {
      faculty: 'Jurusan Kebidanan',
      programs: [
        'D3 Kebidanan Malang',
        'D3 Kebidanan Jember',
        'D3 Kebidanan Kediri',
        'D4 Kebidanan Malang',
        'D4 Kebidanan Kediri',
        'D4 Kebidanan Jember',
        'Prodi Pendidikan Profesi Bidan',
      ],
    },
    {
      faculty: 'Jurusan Keperawatan',
      programs: [
        'D3 Keperawatan Malang',
        'D3 Keperawatan Lawang',
        'D3 Keperawatan Blitar',
        'D3 Keperawatan Trenggalek',
        'D3 Keperawatan Ponorogo',
        'D4 Keperawatan Malang',
        'D4 Keperawatan Lawang',
        'D4 Keperawatan Malang Kelas Internasional',
        'Prodi Pendidikan Profesi Ners',
      ],
    },
    {
      faculty: 'Jurusan Gizi',
      programs: [
        'D3 Gizi Malang',
        'D4 Gizi dan Dietetika Malang',
        'Prodi Pendidikan Profesi Dietisien',
      ],
    },
    {
      faculty: 'Jurusan Rekam Medis dan Informasi Kesehatan',
      programs: [
        'D3 Rekam Medis dan Informasi Kesehatan',
        'D3 Asuransi Kesehatan',
      ],
    },
    {
      faculty: 'Jurusan Analisis Farmasi dan Makanan',
      programs: [
        'D3 Analisis Farmasi dan Makanan',
        'D3 Teknologi Bank Darah',
      ],
    },
    {
      faculty: 'Jurusan Promosi Kesehatan',
      programs: [
        'D4 Promosi Kesehatan',
        'D4 Keselamatan dan Kesehatan Kerja (K3)',
      ],
    },
  ],
  sources: [
    source(
      'Program studi Poltekkes Kemenkes Malang',
      'https://poltekkes-malang.ac.id/index.php/sugeng/halamanstatis/statis-13-prodi.html',
    ),
    source(
      'Sejarah Poltekkes Kemenkes Malang',
      'https://www.poltekkes-malang.ac.id/index.php/sugeng/halamanstatis/statis-1',
    ),
    source(
      'Jurusan Kebidanan Polkesma',
      'https://poltekkes-malang.ac.id/index.php/sugeng/halamanstatis/statis-18-jurusan-kebidanan.html',
    ),
    source(
      'Penerimaan mahasiswa baru 2026',
      'https://poltekkes-malang.ac.id/index.php/sugeng/halamanstatis/statis-42',
    ),
    source('Portal SPMB Polkesma', 'https://spmb.poltekkes-malang.ac.id/'),
    source(
      'Sejarah Kampus 1 Jember',
      'https://kampus-jember.poltekkes-malang.ac.id/halaman/detail/sejarah',
    ),
    source(
      'Visi, misi, dan keunggulan D3 Kebidanan Jember',
      'https://kampus-jember.poltekkes-malang.ac.id/halaman/detail/visi--misi-dan-unggulan-ps-diii-kebidanan-jember',
    ),
  ],
}

export default poltekkesDossier
