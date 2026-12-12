type CampusIntro = {
  history: string
  milestone: string
  studies: string
  location?: string
}

export const campusIntros: Readonly<Record<string, CampusIntro | undefined>> = {
  ub: {
    history: 'berawal dari universitas kotapraja di Malang dan menjadi perguruan tinggi negeri pada',
    milestone: '5 Januari 1963',
    studies: 'Pilihan studinya mencakup pertanian, teknik, kesehatan, dan vokasi. UB juga membuka beberapa program sarjana di',
    location: 'Kediri',
  },
  unej: {
    history: 'berawal dari Universitas Tawang Alun dan menjadi perguruan tinggi negeri pada',
    milestone: '1964',
    studies: 'UNEJ menawarkan program sarjana dan vokasi, dari pertanian hingga kesehatan. Selain di Tegalboto, kegiatan vokasi juga berlangsung di Kampus Jubung,',
    location: 'Jember',
  },
  unair: {
    history: 'diresmikan di Surabaya pada',
    milestone: '10 November 1954',
    studies: 'Pilihan studinya mencakup kesehatan, sains dan teknologi, ilmu sosial, humaniora, serta vokasi. Di luar Surabaya, UNAIR juga memiliki fakultas di',
    location: 'Banyuwangi',
  },
  itb: {
    history: 'berawal dari sekolah teknik di Bandung dan diresmikan sebagai ITB pada',
    milestone: '1959',
    studies: 'Pilihan studinya mencakup teknik, sains, seni dan desain, serta bisnis. Selain di Ganesha, beberapa program berlangsung di Jatinangor dan',
    location: 'Cirebon',
  },
  its: {
    history: 'berawal dari Perguruan Teknik 10 Nopember yang didirikan di Surabaya pada',
    milestone: '1957',
    studies: 'Berpusat di Sukolilo, ITS menawarkan program sarjana dan sarjana terapan, dari sains dan informatika hingga teknik perkapalan dan desain',
  },
  um: {
    history: 'berawal dari perguruan tinggi pendidikan guru di Malang dan menjadi universitas pada',
    milestone: '1999',
    studies: 'UM menawarkan program kependidikan dan nonkependidikan, serta sarjana terapan seperti animasi, tata boga, dan teknologi rekayasa',
  },
  unesa: {
    history: 'berawal dari pendidikan guru di Surabaya dan menjadi universitas pada',
    milestone: '1999',
    studies: 'UNESA menawarkan program kependidikan, nonkependidikan, dan sarjana terapan. Beberapa program sarjana juga tersedia di Kampus',
    location: 'Magetan',
  },
  uinsa: {
    history: 'berawal dari IAIN di Surabaya dan menjadi universitas pada',
    milestone: '2013',
    studies: 'Pilihan studinya mencakup studi Islam, ilmu sosial, teknik, dan kesehatan. Kegiatan kuliah berlangsung di Kampus Ahmad Yani dan',
    location: 'Gunung Anyar',
  },
  uinma: {
    history: 'berawal dari Fakultas Tarbiyah dan menjadi universitas pada',
    milestone: '2004',
    studies: 'Kampus ini memadukan studi Islam dengan ilmu pendidikan, sains, dan kesehatan. Mahasiswa baru mengikuti program ma’had selama satu tahun',
  },
  uinsuka: {
    history: 'berawal dari perguruan tinggi agama Islam di Yogyakarta dan menjadi universitas pada',
    milestone: '2004',
    studies: 'Pilihan studinya mencakup studi Islam, humaniora, sains, dan kesehatan. UIN Suka juga menawarkan sarjana terapan Teknologi Produksi Halal',
  },
  polije: {
    history: 'berawal dari politeknik pertanian dan menjadi perguruan tinggi mandiri pada',
    milestone: '1998',
    studies: 'Kampus vokasi ini menawarkan program D3 dan D4 di bidang pertanian, pangan, kesehatan, dan teknologi. Selain di Jember, POLIJE juga memiliki kampus di',
    location: 'Bondowoso',
  },
  ugm: {
    history: 'berdiri di Yogyakarta pada',
    milestone: '19 Desember 1949',
    studies: 'Kampus utamanya berada di Bulaksumur, Sleman. Pilihan studinya mencakup kesehatan, teknik, pertanian, ilmu sosial, dan humaniora, serta program sarjana terapan di Sekolah Vokasi',
  },
  uny: {
    history: 'berawal dari IKIP Yogyakarta dan menjadi universitas pada',
    milestone: '1999',
    studies: 'UNY menawarkan program kependidikan, nonkependidikan, dan sarjana terapan. Program vokasinya tersebar di Kampus Wates dan',
    location: 'Semanu',
  },
  umj: {
    history: 'didirikan atas prakarsa warga Muhammadiyah Jember pada',
    milestone: '1981',
    studies: 'Pilihan studinya mencakup pendidikan, pertanian, teknik, dan kesehatan. Selain kampus utama di Sumbersari, UMJ juga memiliki kampus di Genteng,',
    location: 'Banyuwangi',
  },
  ipb: {
    history: 'berawal dari fakultas pertanian di Bogor dan berdiri sebagai institut pada',
    milestone: '1 September 1963',
    studies: 'Berpusat di Dramaga, IPB menawarkan program sarjana dan sarjana terapan, dari pertanian, kehutanan, dan pangan hingga bisnis dan sains data',
  },
  ui: {
    history: 'berakar dari pendidikan kedokteran di Batavia dan memakai nama Universitas Indonesia sejak',
    milestone: '1950',
    studies: 'UI menawarkan studi di bidang kesehatan, teknik, ilmu sosial, humaniora, dan vokasi. Kampus utamanya berada di Depok, dengan kampus lain di',
    location: 'Salemba',
  },
  unpad: {
    history: 'berdiri di Bandung pada',
    milestone: '11 September 1957',
    studies: 'Kampus utamanya berada di Jatinangor, Sumedang. Pilihan studinya mencakup kesehatan, pertanian, ilmu sosial, humaniora, dan vokasi, dengan beberapa program juga tersedia di',
    location: 'Pangandaran',
  },
  uinkhas: {
    history: 'berawal dari Fakultas Tarbiyah di Jember dan menjadi universitas pada',
    milestone: '2021',
    studies: 'Pilihan studinya mencakup studi Islam, pendidikan, hukum, dan ekonomi, dengan program seperti Tadris Biologi dan Psikologi Islam',
  },
  poltekkes: {
    history: 'berdiri dari penggabungan tujuh akademi kesehatan di Jawa Timur pada',
    milestone: '12 November 2001',
    studies: 'Kampus ini menawarkan pendidikan vokasi di bidang kesehatan. Program kebidanan juga tersedia di Kampus 1',
    location: 'Jember',
  },
  polinema: {
    history: 'berawal dari program diploma teknik Universitas Brawijaya dan menjadi politeknik mandiri pada',
    milestone: '2004',
    studies: 'Polinema menawarkan pendidikan vokasi di bidang teknik, informatika, akuntansi, dan bisnis. Selain di Malang, programnya juga tersedia di Kediri, Lumajang, dan',
    location: 'Pamekasan',
  },
  'tel-u': {
    history: 'berdiri dari penggabungan empat perguruan tinggi di Bandung pada',
    milestone: '2013',
    studies: 'Pilihan studinya mencakup telekomunikasi, informatika, bisnis, komunikasi, dan desain. Selain di Bandung, Tel-U juga memiliki kampus di Jakarta, Surabaya, dan',
    location: 'Purwokerto',
  },
  uns: {
    history: 'diresmikan di Surakarta pada',
    milestone: '11 Maret 1976',
    studies: 'Pilihan studinya mencakup pendidikan, kesehatan, teknik, seni, dan vokasi. Selain kampus utama di Kentingan, beberapa program tersedia di Kebumen, Magetan, dan',
    location: 'Madiun',
  },
  udayana: {
    history: 'berawal dari Fakultas Sastra cabang Universitas Airlangga dan resmi berdiri di Bali pada',
    milestone: '17 Agustus 1962',
    studies: 'Pilihan studinya mencakup kedokteran, teknik, pertanian, ilmu budaya, pariwisata, hingga kelautan dan perikanan. Selain kampus utama di Bukit Jimbaran, kegiatan kuliah juga berlangsung di',
    location: 'Denpasar',
  },
  uinwasongo: {
    history: 'berawal dari IAIN di Semarang dan menjadi universitas pada',
    milestone: '2014',
    studies: 'Pilihan studinya mencakup studi Islam, pendidikan, hukum, ekonomi, sains dan teknologi, psikologi, serta kedokteran. Kegiatan kuliah terpusat di kawasan',
    location: 'Ngaliyan',
  },
}
