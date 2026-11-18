# Jumanji 2027 — Supernova

Situs campus expo tahunan MAN 1 Jember. 24 kampus, satu lapangan, satu hari.

Dibangun dengan Next.js 16 (App Router), React 19, TypeScript, Motion, dan Tailwind CSS v4.
Ini masih berupa **kerangka**: struktur, sistem visual, dan interaksi utama sudah jalan,
tetapi sebagian data (nama koordinator, booth, rundown final, narasumber, dokumentasi,
maskot) sengaja dikosongkan dan diberi label “menyusul”.

## Menjalankan

```bash
pnpm install
pnpm dev
```

Buka http://localhost:3000.

```bash
pnpm typecheck   # cek TypeScript
pnpm build       # build produksi
pnpm start       # jalankan hasil build
```

## Struktur

```
app/
  layout.tsx                 font, metadata, header/footer, latar ungu + kaca buram
  page.tsx                   beranda (menyusun semua section)
  kampus/[slug]/page.tsx     halaman detail kampus (static params)
  organisator/page.tsx       halaman panitia
  globals.css                token warna, kaca buram, motion, layer components
  icon.svg                   favicon
components/
  layout/                    header (pill + dialog menu) dan footer
  ui/                        ikon, stiker SVG, rusa maskot, Reveal, Magnetic,
                             SectionHeading
features/
  campuses/                  data + kartu + grid + detail kampus
  landing/components/        hero, ticker, kampus, rundown, aktivitas, dokumentasi, FAQ
  organizers/                data panitia
lib/
  site.ts                    konfigurasi acara + env countdown
  use-prefers-reduced-motion.ts
  utils.ts                   cn()
public/logos/                logo 24 kampus
```

## Mengubah konten

| Yang ingin diubah | File |
| --- | --- |
| Tanggal, venue, tagline, nama edisi | `lib/site.ts` |
| Menu navigasi | `lib/site.ts` (`navItems`) |
| Daftar kampus, koordinator, booth, Instagram, program studi | `features/campuses/data.ts` |
| Logo kampus | `public/logos/` lalu isi `logo` di data kampus |
| Teks hero | `features/landing/components/hero.tsx` |
| Rundown | `features/landing/components/rundown.tsx` |
| Aktivitas paspor bintang | `features/landing/components/activity.tsx` + `passport.tsx` |
| Slot dokumentasi | `features/landing/components/documentation.tsx` |
| FAQ | `features/landing/components/faq.tsx` |
| Panitia inti + divisi | `features/organizers/data.ts` |
| Maskot | `components/ui/deer-mascot.tsx` |

Tidak ada CMS. Semua konten memang diedit lewat kode agar perubahan bebas tanpa
mengikat panitia ke satu alur admin.

## Countdown

Hitung mundur di hero dikendalikan environment variable dan **default-nya mati**:

```bash
NEXT_PUBLIC_SHOW_COUNTDOWN=true
```

Saat mati, kartu tiket menampilkan “Save the date” + lokasi. Saat hidup, tampil hitung
mundur ke `2027-01-16T07:00:00+07:00` (ubah di `lib/site.ts`). Karena memakai
`NEXT_PUBLIC_*`, nilainya dibaca saat build — restart/rebuild setelah mengubahnya.

## Placeholder yang menunggu data

- **Maskot rusa** — `components/ui/deer-mascot.tsx` masih ilustrasi SVG sementara.
  Ganti dengan aset final (idealnya PNG/SVG transparan, proporsi persegi) dan pertahankan
  slot yang sama di hero.
- **Koordinator & booth** — `null` di data kampus otomatis tampil “Menyusul”.
- **Program studi** — array `programs` masih kosong; halaman detail menampilkan catatan
  bahwa daftar akan dilengkapi delegasi.
- **Rundown** — 6 slot contoh 07.00–13.00, ditandai draf.
- **Aktivitas** — kartu paspor bintang di situs adalah contoh mekanisme; aturan final
  dan hadiah belum ditetapkan.
- **Dokumentasi** — 4 slot polaroid kosong.
- **Kontak/Instagram** — belum diisi di `lib/site.ts` dan data kampus.
- **Narasumber talkshow** — belum ada section; tambahkan saat nama sudah pasti.

## Sistem visual

- Palet ungu: lavender `#efe6ff`, tinta `#1a0f38`, violet `#6b3bf0`, magenta `#ff3ea5`,
  pearl `#d3c2ff`, cyan `#4fd6ea`. Token di `app/globals.css` (`:root` + `@theme inline`).
- Tipografi: **Bricolage Grotesque** (display) + **Plus Jakarta Sans** (body), lewat
  `next/font/google`.
- Material: **kaca buram di atas kertas**. Panel memakai `.paper` / `.paper-sm`:
  gradien putih–lavender tembus pandang, `backdrop-filter: blur(...) saturate(...)`,
  kilau diagonal tipis, lalu tetap dibingkai garis tinta 2.5–3 px, bayangan offset keras,
  rotasi kecil, selotip, stempel, polaroid, dan label pil. Latar `.paper-bg` memberi
  bloom violet/magenta/cyan supaya efek kaca punya sesuatu untuk diburamkan.
- Kelas pendukung: `.glass` (footer + sheet menu), `.orb` (lingkaran maskot),
  `.panel-violet` (band CTA), `.logo-badge` (lingkaran bintang), `.ticker-band`.
- Motion: hover/press 140–200 ms, reveal 600 ms, marquee 34 dtk, float 7 dtk.
  Semua berhenti atau disederhanakan lewat `prefers-reduced-motion`.
- `app/globals.css` menaruh kelas komponen di `@layer components` supaya utility
  Tailwind tetap bisa menimpanya (mis. `hidden md:inline-flex` pada tombol).

## Catatan teknis

- `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching` (default
  Next 16 di repo ini). Halaman kampus memakai `generateStaticParams` untuk 24 slug.
- Logo memakai `<img>` biasa (bukan `next/image`) agar SVG dari Wikimedia bisa
  dipakai tanpa konfigurasi tambahan. Semuanya `loading="lazy"`.
- Halaman detail kampus mengembalikan 404 untuk slug yang tidak dikenal.
- Navigasi antar halaman memakai `<Link>` (tanpa reload). Kartu kampus memakai React
  `<ViewTransition>` untuk morph logo ke halaman detail.
- Semua teks utama berbahasa Indonesia; `lang="id"` sudah diset.

## Ide aktivitas hari-H

Section “Aktivitas” menampilkan konsep **paspor bintang**: satu kartu cetak per kelas
dengan 24 slot, dicap di tiap booth, lalu kelas dengan cap terbanyak diumumkan saat
penutupan. Kartu di situs bisa diklik untuk mencoba mekanismenya. Alasannya: tidak
butuh akun, tidak butuh ponsel per siswa, dan tetap inklusif untuk ±15% siswa tanpa
perangkat.

Alternatif yang bisa dikembangkan:

1. **Supernova meter** — satu bar energi global yang naik setiap ada kunjungan;
   mencapai 100% saat penutupan. Simpel untuk layar besar.
2. **Photo hunt versi tim** — tim 3–4 orang dengan satu ponsel, QR booth berotasi
   sebagai approval. Perlu backend, auth ringan, dan moderasi.
3. **Kuis kelas** — satu perangkat per kelas, skor tampil di panggung. Perlu operator
   dan alur yang ketat agar tidak macet.

## Sebelum rilis

- [ ] Ganti ilustrasi maskot dengan aset final.
- [ ] Isi koordinator, booth, Instagram, dan program studi tiap kampus.
- [ ] Finalkan rundown dan jam.
- [ ] Tetapkan aturan paspor bintang dan hadiahnya.
- [ ] Masukkan dokumentasi asli.
- [ ] Isi kontak resmi panitia.
- [ ] Cek ulang di 360, 768, 1024, 1440 px dan mode reduced motion.
