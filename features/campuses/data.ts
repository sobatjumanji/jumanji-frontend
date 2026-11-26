export type CampusTone = 'violet' | 'magenta' | 'cyan' | 'pearl' | 'mint'

export type Delegate = {
  name: string
  major?: string
  portrait?: string
}

export type CampusDelegation = {
  koji?: Delegate
  soji?: readonly Delegate[]
  sampleNote?: string
}

export type Campus = {
  slug: string
  short: string
  name: string
  city: string
  type: 'Negeri' | 'Swasta'
  logo: string | null
  tone: CampusTone
  /** Isi setelah data delegasi final. `null` ditampilkan sebagai "Menyusul". */
  coordinator: string | null
  booth: string | null
  instagram: string | null
  programs: string[]
  dossier?: {
    summary: string
    compactTitle?: boolean
    delegation?: CampusDelegation
  }
}

export const campuses: Campus[] = [
  {
    slug: 'unesa',
    short: 'UNESA',
    name: 'Universitas Negeri Surabaya',
    city: 'Surabaya',
    type: 'Negeri',
    logo: '/logos/unesa.png',
    tone: 'violet',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'UNESA di Surabaya bisa jadi titik awal untuk membandingkan pilihan kuliah dan suasana belajar. ' +
        'Mampir ke booth untuk berbagi cerita dan menanyakan hal yang paling ingin kamu ketahui.',
    },
  },
  {
    slug: 'unair',
    short: 'UNAIR',
    name: 'Universitas Airlangga',
    city: 'Surabaya',
    type: 'Negeri',
    logo: '/logos/unair.png',
    tone: 'magenta',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
  },
  {
    slug: 'its',
    short: 'ITS',
    name: 'Institut Teknologi Sepuluh Nopember',
    city: 'Surabaya',
    type: 'Negeri',
    logo: '/logos/its.png',
    tone: 'cyan',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Di ITS Surabaya, rasa ingin tahu bisa menjadi awal percakapan tentang teknologi dan masa depan. ' +
        'Kunjungi booth ITS untuk bertanya langsung kepada delegasi tentang pengalaman kuliah dan ' +
        'hal-hal yang ingin kamu eksplorasi.',
    },
  },
  {
    slug: 'uinsa',
    short: 'UINSA',
    name: 'Universitas Islam Negeri Sunan Ampel Surabaya',
    city: 'Surabaya',
    type: 'Negeri',
    logo: '/logos/uinsa.jpg',
    tone: 'pearl',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Nama Sunan Ampel membuka obrolan tentang pilihan studi dan kehidupan kampus UINSA di Surabaya. ' +
        'Saat expo, tanyakan langsung kepada delegasi tentang bidang yang ingin kamu dalami.',
    },
  },
  {
    slug: 'ub',
    short: 'UB',
    name: 'Universitas Brawijaya',
    city: 'Malang',
    type: 'Negeri',
    logo: '/logos/ub.png',
    tone: 'pearl',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'UB di Malang mengundangmu membandingkan pilihan studi dan membayangkan kehidupan sebagai ' +
        'mahasiswa. Mampir ke booth Universitas Brawijaya untuk bertukar cerita dan menyiapkan ' +
        'pertanyaanmu.',
    },
  },
  {
    slug: 'polinema',
    short: 'POLINEMA',
    name: 'Politeknik Negeri Malang',
    city: 'Malang',
    type: 'Negeri',
    logo: '/logos/polinema.png',
    tone: 'mint',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'POLINEMA di Malang bisa menjadi titik awal untuk membandingkan pilihan kuliah dan suasana belajar. Mampir ke booth untuk berbagi cerita dan menanyakan hal yang paling ingin kamu ketahui.',
      compactTitle: true,
    },
  },
  {
    slug: 'uinma',
    short: 'UINMA',
    name: 'Universitas Islam Negeri Maulana Malik Ibrahim Malang',
    city: 'Malang',
    type: 'Negeri',
    logo: '/logos/uinma.jpg',
    tone: 'violet',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'UIN Maulana Malik Ibrahim Malang adalah universitas Islam negeri di Malang. Saat berkunjung, tanyakan bidang studi yang kamu minati dan bagaimana kehidupan belajar di kampus.',
    },
  },
  {
    slug: 'um',
    short: 'UM',
    name: 'Universitas Negeri Malang',
    city: 'Malang',
    type: 'Negeri',
    logo: '/logos/um.jpg',
    tone: 'magenta',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Universitas Negeri Malang berada di Malang. Mampir untuk bertanya tentang pilihan studi, pengalaman kuliah, dan hal yang perlu kamu pertimbangkan saat memilih program.',
    },
  },
  {
    slug: 'umm',
    short: 'UMM',
    name: 'Universitas Muhammadiyah Malang',
    city: 'Malang',
    type: 'Swasta',
    logo: '/logos/umm.png',
    tone: 'cyan',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Universitas Muhammadiyah Malang adalah perguruan tinggi swasta di Malang. Tanyakan tentang bidang yang kamu minati dan pengalaman belajar di kampus.',
    },
  },
  {
    slug: 'umj',
    short: 'UMJ',
    name: 'Universitas Muhammadiyah Jember',
    city: 'Jember',
    type: 'Swasta',
    logo: '/logos/umj.png',
    tone: 'violet',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary: 'Jelajahi pilihan studi Universitas Muhammadiyah Jember dan siapkan pertanyaan tentang kehidupan kuliah di kampus swasta.',
    },
  },
  {
    slug: 'uinkhas',
    short: 'UINKHAS',
    name: 'Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember',
    city: 'Jember',
    type: 'Negeri',
    logo: '/logos/uinkhas.png',
    tone: 'magenta',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary: 'Kenali pilihan studi dan pengalaman kuliah di kampus Islam negeri yang berlokasi di Jember.',
    },
  },
  {
    slug: 'polije',
    short: 'POLIJE',
    name: 'Politeknik Negeri Jember',
    city: 'Jember',
    type: 'Negeri',
    logo: '/logos/polije.png',
    tone: 'cyan',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary: 'Kenali jalur pendidikan vokasi di Politeknik Negeri Jember dan tanyakan bagaimana pembelajaran praktik terhubung dengan bidang studi.',
    },
  },
  {
    slug: 'unej',
    short: 'UNEJ',
    name: 'Universitas Jember',
    city: 'Jember',
    type: 'Negeri',
    logo: '/logos/unej.png',
    tone: 'pearl',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary: 'Jelajahi ragam pilihan studi di Universitas Jember dan tanyakan cara membandingkan program sesuai minatmu.',
    },
  },
  {
    slug: 'unpad',
    short: 'UNPAD',
    name: 'Universitas Padjadjaran',
    city: 'Bandung',
    type: 'Negeri',
    logo: '/logos/unpad.png',
    tone: 'mint',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      compactTitle: true,
      summary:
        'UNPAD di Bandung membuka ruang untuk mencari tahu pilihan kuliah dan kehidupan kampus. ' +
        'Datang ke booth untuk berbincang dengan delegasi, berbagi rasa ingin tahu, dan mencari ' +
        'gambaran yang cocok untuk langkahmu berikutnya.',
    },
  },
  {
    slug: 'itb',
    short: 'ITB',
    name: 'Institut Teknologi Bandung',
    city: 'Bandung',
    type: 'Negeri',
    logo: '/logos/itb.png',
    tone: 'violet',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      compactTitle: true,
      summary:
        'Institut Teknologi Bandung berada di Bandung. Tanyakan bidang yang ingin kamu dalami, cara membandingkan program, dan hal yang perlu disiapkan untuk seleksi.',
    },
  },
  {
    slug: 'tel-u',
    short: 'TEL-U',
    name: 'Telkom University',
    city: 'Bandung',
    type: 'Swasta',
    logo: '/logos/telu.png',
    tone: 'magenta',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Telkom University berada di Bandung. Mampir ke booth TEL-U untuk berbagi bidang yang kamu minati dan bertanya kepada delegasi tentang cara mencari program studi yang sesuai.',
    },
  },
  {
    slug: 'ipb',
    short: 'IPB',
    name: 'IPB University',
    city: 'Bogor',
    type: 'Negeri',
    logo: '/logos/ipb.png',
    tone: 'cyan',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'IPB University berada di Bogor. Mampir ke booth IPB dan tanyakan kepada delegasi bagaimana menelusuri pilihan studi yang sesuai dengan minat serta rencana kuliahmu.',
    },
  },
  {
    slug: 'ui',
    short: 'UI',
    name: 'Universitas Indonesia',
    city: 'Depok',
    type: 'Negeri',
    logo: '/logos/ui.png',
    tone: 'pearl',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary: 'Cari tahu tentang pilihan studi di Universitas Indonesia dan hal yang bisa dipersiapkan untuk merantau kuliah di Depok.',
    },
  },
  {
    slug: 'uinsuka',
    short: 'UIN SUKA',
    name: 'Universitas Islam Negeri Sunan Kalijaga Yogyakarta',
    city: 'Yogyakarta',
    type: 'Negeri',
    logo: '/logos/uinsuka.png',
    tone: 'mint',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Di Yogyakarta, kenali pengalaman belajar di kampus Islam negeri. Ceritakan bidang yang kamu minati dan tanyakan cara mencari lingkungan kuliah yang cocok dengan tujuanmu.',
    },
  },
  {
    slug: 'ugm',
    short: 'UGM',
    name: 'Universitas Gadjah Mada',
    city: 'Yogyakarta',
    type: 'Negeri',
    logo: '/logos/ugm.png',
    tone: 'violet',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Di Yogyakarta, tanyakan bagaimana memilih bidang studi, menyiapkan diri untuk seleksi, dan membayangkan keseharian sebagai mahasiswa. Bawa rasa ingin tahumu ke booth.',
    },
  },
  {
    slug: 'uii',
    short: 'UII',
    name: 'Universitas Islam Indonesia',
    city: 'Yogyakarta',
    type: 'Swasta',
    logo: '/logos/uii.png',
    tone: 'magenta',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Di Yogyakarta, bandingkan pilihan kuliah di perguruan tinggi Islam swasta: tanyakan hal yang perlu dipertimbangkan saat memilih program dan menyiapkan diri untuk masuk.',
    },
  },
  {
    slug: 'uny',
    short: 'UNY',
    name: 'Universitas Negeri Yogyakarta',
    city: 'Yogyakarta',
    type: 'Negeri',
    logo: '/logos/uny.png',
    tone: 'cyan',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Universitas Negeri Yogyakarta berada di Yogyakarta. Mampir ke booth UNY untuk berbagi bidang yang kamu minati dan bertanya kepada delegasi tentang cara mencari program studi yang sesuai.',
    },
  },
  {
    slug: 'uinwasongo',
    short: 'UIN WASONG',
    name: 'Universitas Islam Negeri Walisongo Semarang',
    city: 'Semarang',
    type: 'Negeri',
    logo: '/logos/uinwasongo.png',
    tone: 'pearl',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Di Semarang, gali gambaran belajar di kampus Islam negeri. Tanyakan bagaimana mengenali minat akademikmu dan informasi apa yang sebaiknya dicari sebelum memilih program studi.',
      compactTitle: true,
    },
  },
  {
    slug: 'uinsyarif',
    short: 'UIN SYARIF',
    name: 'Universitas Islam Negeri Syarif Hidayatullah Jakarta',
    city: 'Tangerang',
    type: 'Negeri',
    logo: '/logos/uinsyarif.png',
    tone: 'mint',
    coordinator: null,
    booth: null,
    instagram: null,
    programs: [],
    dossier: {
      summary:
        'Kampus ini berada di Tangerang. Mampir ke booth UIN SYARIF dan ceritakan bidang yang membuatmu penasaran; ajak delegasi berbagi cara menelusuri informasi studi yang bisa kamu dalami setelah Jumanji.',
    },
  },
]

export const campusWebsites: Readonly<Record<string, string | undefined>> = {
  unesa: 'https://www.unesa.ac.id/',
  unair: 'https://unair.ac.id/',
  its: 'https://www.its.ac.id/',
  uinsa: 'https://uinsa.ac.id/',
  ub: 'https://ub.ac.id/',
  polinema: 'https://www.polinema.ac.id/',
  uinma: 'https://uin-malang.ac.id/',
  um: 'https://um.ac.id/',
  umm: 'https://www.umm.ac.id/',
  umj: 'https://unmuhjember.ac.id/',
  uinkhas: 'https://uinkhas.ac.id/',
  polije: 'https://polije.ac.id/',
  unej: 'https://unej.ac.id/',
  unpad: 'https://www.unpad.ac.id/',
  itb: 'https://www.itb.ac.id/',
  'tel-u': 'https://telkomuniversity.ac.id/',
  ipb: 'https://www.ipb.ac.id/',
  ui: 'https://www.ui.ac.id/',
  uinsuka: 'https://uin-suka.ac.id/',
  ugm: 'https://ugm.ac.id/',
  uii: 'https://www.uii.ac.id/',
  uny: 'https://www.uny.ac.id/',
  uinwasongo: 'https://walisongo.ac.id/',
  uinsyarif: 'https://www.uinjkt.ac.id/',
}

export const campusCities = Array.from(new Set(campuses.map((campus) => campus.city)))

export function getCampus(slug: string) {
  return campuses.find((campus) => campus.slug === slug)
}

export function getCampusNeighbours(slug: string) {
  const index = campuses.findIndex((campus) => campus.slug === slug)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: campuses[(index - 1 + campuses.length) % campuses.length],
    next: campuses[(index + 1) % campuses.length],
  }
}

export const campusToneColor: Record<CampusTone, string> = {
  violet: '#a97bff',
  magenta: '#ff6fc8',
  cyan: '#6fe9ff',
  pearl: '#dcc9ff',
  mint: '#8ff7d2',
}
