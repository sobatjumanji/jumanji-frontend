# Jumanji 2027 — Supernova

Situs campus expo tahunan MAN 1 Jember.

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
  layout.tsx                 font, metadata, latar ungu + kaca buram
  template.tsx               batas transisi kartu kampus
  (site)/                    halaman dengan header dan footer biasa
    page.tsx                 beranda
    kampus/page.tsx          daftar kampus
    kampus/[slug]/page.tsx   halaman detail kampus (static params)
    panitia/page.tsx         halaman panitia
  segera-hadir/page.tsx       teaser tanpa navigasi situs
  links/page.tsx             halaman tautan ala linktree (jumanji.id/links)
  globals.css                token warna, kaca buram, motion, layer components
  icon.svg                   favicon
components/
  layout/                    header (pill + dialog menu) dan footer
  ui/                        ikon, stiker SVG, rusa maskot, Reveal, Magnetic,
                             SectionHeading
features/
  campuses/                  data + kartu + grid + detail kampus
  landing/components/        hero, ticker, dokumentasi, rundown, FAQ
  links/data.ts              daftar tautan halaman /links
  organizers/                data panitia
lib/
  site.ts                    konfigurasi acara + env countdown
  use-prefers-reduced-motion.ts
  utils.ts                   cn()
public/logos/                logo kampus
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
| Halaman tautan `/links` | `features/links/data.ts` |
| Slot dokumentasi | `features/landing/components/documentation.tsx` |
| FAQ | `features/landing/components/faq.tsx` |
| Panitia inti + divisi | `features/organizers/data.ts` |
| Maskot | `components/ui/deer-mascot.tsx` |

Konten situs publik tetap diedit lewat kode, kecuali profil Soji yang dipublikasikan dari portal foto.

## Preorder merchandise

- `/merchandise` — katalog dan keranjang. Tidak ditampilkan di navigasi dan diberi `noindex`, tetapi bisa dibuka lewat URL langsung, termasuk saat mode Segera Hadir aktif. Ini bukan akses privat.
- Edit [`features/merchandise/catalog.ts`](features/merchandise/catalog.ts) untuk mengubah lima produk: tiga pin (Rp8.000/buah) dan dua cermin saku (Rp15.000/buah). Foto ada di `public/merchandise/`; satu desain cermin punya foto tambahan. Tidak ada paket. Pesanan menyimpan salinan nama, harga, dan rincian saat dibuat. Semua produk pre-order dengan pengambilan di MAN 1 Jember; jadwal dikonfirmasi panitia. Tidak ada penghitung stok atau ongkos kirim.
- Checkout tamu memakai **Midtrans Core API QRIS**, tanpa redirect ke Midtrans. Halaman pesanan menampilkan QRIS, ringkasan, dan lini masa hingga merchandise diambil. Setelah Midtrans mengonfirmasi pembayaran, Mailjet mengirim tanda terima berbahasa Indonesia dengan QR pengambilan, kode unik 8 karakter, dan tautan privat ke pesanan. QR pengambilan berbeda dengan QR pembayaran.
- `/admin-merchandise` — dasbor penjualan dan pengambilan. Panitia bisa memindai QR dengan kamera (HTTPS dan izin kamera diperlukan), memasukkan kode, atau mencari berdasarkan nama/email. Panitia dapat menandai pesanan siap diambil dan sudah diambil. Tangani refund dan masalah pembayaran secara manual melalui panitia Jumanji dan dasbor Midtrans.

### Penyiapan sebelum membuka preorder

1. Jalankan [`db/migrations/002-merchandise.sql`](db/migrations/002-merchandise.sql) sekali pada database yang digunakan oleh `DATABASE_URL`. Pastikan role aplikasi punya akses ke tabel di skema privat `merchandise`; jangan tambahkan skema tersebut ke *Exposed Schemas* Supabase. Gunakan database sandbox terpisah dari produksi.
2. Atur `MERCH_ORIGIN` ke origin HTTPS yang tepat tanpa slash akhir, `MERCH_ADMIN_PASSWORD` ke kata sandi kuat dan unik, dan `MERCH_SESSION_KEY` menggunakan `openssl rand -hex 32`. Aktifkan rate limiting di edge untuk checkout dan login admin sebelum rilis.
3. Aktifkan **Core API QRIS** di Midtrans. Isi `MIDTRANS_SERVER_KEY` dan, bila perlu, ubah `MIDTRANS_QRIS_ACQUIRER` sesuai kanal QRIS yang aktif (bawaan `gopay`). Tetapkan Payment Notification URL ke `https://<domain>/api/merchandise/midtrans` di dasbor Midtrans. Endpoint harus bisa diakses Midtrans tanpa login atau redirect. Jika pengiriman email gagal, periksa log server dan kirim ulang notifikasi melalui dasbor Midtrans; transaksi tetap tercatat sudah dibayar.
4. Verifikasi pengirim atau domain `jumanji.id` di Mailjet untuk API key yang dipakai. Isi `MERCH_RECEIPT_FROM` dengan alamat email lengkap (misalnya `merchandise@jumanji.id`), atau domain terverifikasi saja untuk memakai alamat `merchandise@` pada domain tersebut. Isi `MAILJET_API_KEY` dan `MAILJET_SECRET_KEY` sebagai variabel server. Jangan masukkan kunci ke kode atau chat.
5. Uji dengan `MIDTRANS_PRODUCTION=false`, kunci server sandbox, dan `MERCH_ORIGIN` yang sesuai dengan deployment sandbox. Buat pesanan, salin URL gambar QRIS dari halaman pesanan, lalu tempel di [simulator QRIS Midtrans](https://simulator.sandbox.midtrans.com/v2/qris/index). Pilih **Scan QR** dan selesaikan simulasi; jangan bayar lewat bank atau dompet digital. Kembali ke halaman pesanan dan pilih **Perbarui status**. Untuk pesanan sandbox, tombol ini memeriksa settlement langsung ke Midtrans jika webhook belum masuk. Pastikan **Pembayaran berhasil**, QR pengambilan, dan email tanda terima muncul.
6. Untuk rilis, gunakan kunci Midtrans produksi dan atur `MIDTRANS_PRODUCTION=true`. `MERCH_CHECKOUT_ENABLED` tetap `false` sampai siap membuka preorder. Ubah ke `true` dan deploy ulang saat dibuka; kembalikan ke `false` dan deploy ulang saat ditutup. Tautan dan pengambilan pesanan lama tetap aktif setelah checkout ditutup. Halaman pesanan/admin tidak dikirim ke Analytics atau Speed Insights.
7. Pengujian lokal tanpa transaksi, email, atau perubahan database sungguhan: `node scripts/check-merchandise.mjs`.

## Portal pengumpulan foto

- `/upload-foto` — kode kampus untuk Soji/Koji, atau kode Panitia untuk semua anggota Panitia. Jabatan Panitia diambil dari daftar nama, bukan diisi peserta. Tidak perlu akun pribadi. Draf tetap di perangkat sampai diunggah. Pilih nama yang sudah mengunggah untuk melihat foto tersimpan beserta jurusan atau jabatan. Akses daftar nama dan **Hapus foto** dibatasi per kampus atau Panitia, bukan per orang. Siapa pun yang memiliki kode kelompok tersebut bisa menghapus unggahan dalam kelompok itu; nama tetap terdaftar. Jika foto disajikan melalui domain publik R2, siapa pun yang memiliki tautan lengkapnya bisa melihat foto tanpa masuk.
- `/admin-foto` — lacak foto per kampus, kelola daftar nama, lihat foto tersimpan, dan hapus unggahan. Kampus lengkap jika Koji dan minimal satu Soji terdaftar dan semua peserta di kampus itu sudah mengunggah.
- Saat penyiapan awal, setiap kampus memiliki satu Koji sesuai daftar penyelenggara. Tambahkan Soji dan anggota panitia lewat dasbor sebelum membagikan kode.
- Soji yang mencentang persetujuan saat mengunggah tampil di `/kampus/[slug]` dengan nama, jurusan, dan foto. Menghapus foto lewat portal atau dasbor juga menyembunyikan profil publik. Unggahan tanpa persetujuan dan unggahan peran lain tidak masuk daftar publik. Foto lama di Google Drive maupun foto baru di R2 tetap didukung. Persetujuan ini mengatur daftar profil publik, bukan akses tautan langsung pada domain publik R2; orang yang memiliki tautan lengkap tetap bisa membuka foto.

### BotID di Vercel

BotID memeriksa permintaan masuk ke portal foto (peserta dan admin), checkout merchandise,
dan login admin merchandise. Notifikasi Midtrans tidak memakai BotID karena berasal dari
server Midtrans, bukan browser. Pertahankan OIDC di pengaturan proyek Vercel. Uji dari
browser pada deployment Vercel dengan origin yang sesuai; pengembangan lokal tidak
menjalankan verifikasi BotID.

### Supabase dan Vercel

1. Jalankan [`db/photo-portal.sql`](db/photo-portal.sql) di Supabase SQL Editor untuk menyiapkan skema privat `photo_portal` dan daftar kampus. Skrip ini tidak menambahkan data peserta. Jangan tambahkan skema ini ke *Exposed Schemas*.
2. Ambil URL dari **Connect → Transaction pooler** di proyek Supabase (port `6543`, username dengan akhiran project ref). Pakai `?sslmode=verify-full`, dan *URL-encode* karakter khusus dalam kata sandi. Direct connection bisa dipakai dari jaringan yang mendukung IPv6. Pergunakan akun Postgres khusus dengan izin terbatas ke skema `photo_portal` jika memungkinkan.
3. Isi variabel server sesuai [`.env.example`](.env.example) di Vercel → Project Settings → Environment Variables; untuk lokal, gunakan `.env.local`. Buat `PHOTO_SESSION_KEY` dengan `openssl rand -hex 32`. Untuk `PHOTO_SCOPE_SECRETS`, simpan satu objek JSON berisi kode akses berbeda untuk setiap slug kampus dan `panitia`. Kode boleh pendek, tetapi tidak boleh kosong, misalnya `{"unair":"<kode-kampus>","panitia":"<kode-panitia>"}`. Gunakan `itdev` sebagai username dan tetapkan kata sandi admin sendiri. Tidak ada batas minimum 12 karakter untuk kata sandi admin, tetapi gunakan kata sandi yang kuat dan unik karena akun ini bisa mengelola semua unggahan. Tetapkan `PHOTO_PORTAL_ORIGIN` ke domain HTTPS yang benar **tanpa** garis miring belakang. Gunakan database dan kredensial terpisah untuk Preview jika diperlukan, lalu deploy ulang.
4. Opsional: atur `PHOTO_PORTAL_CLOSES_AT` ke timestamp ISO 8601 dengan zona waktu. Peserta tidak bisa membuka akses baru atau mengunggah setelah waktu itu. Sesi peserta yang masih aktif tetap bisa menghapus foto; dashboard tetap bisa dipakai. Untuk mencabut sesi yang sudah aktif, ganti kode terkait atau rotasi `PHOTO_SESSION_KEY`.

Untuk database yang sudah ada, jalankan [`db/migrations/002-campus-roster.sql`](db/migrations/002-campus-roster.sql), [`db/migrations/003-pens-scope.sql`](db/migrations/003-pens-scope.sql), [`db/migrations/008-udayana-uinma-roster.sql`](db/migrations/008-udayana-uinma-roster.sql), dan [`db/migrations/009-restore-uinwasongo-telkom-scopes.sql`](db/migrations/009-restore-uinwasongo-telkom-scopes.sql) jika belum diterapkan. Pastikan `PHOTO_SCOPE_SECRETS` memuat kode unik untuk semua 25 kampus aktif (termasuk `pens`, `udayana`, `uinwasongo`, dan `tel-u`) serta `panitia`.

Jalankan [`db/migrations/005-panitia-roster.sql`](db/migrations/005-panitia-roster.sql) sebelum deploy versi yang memakai satu peran Panitia. Migrasi ini menggabungkan peran Minji, Panji, Pacil, dan Koorwil menjadi `panitia`, lalu menambahkan daftar Panitia beserta jabatannya tanpa menduplikasi nama yang sudah ada. Foto Panitia tidak otomatis tampil di `/panitia`.

Untuk menyiapkan impor roster, jalankan `python scripts/extract-campus-roster.py /path/to/roster.xlsx` dengan `openpyxl` terpasang. Skrip membaca `NAMA` dan `ANGKATAN` serta mengklasifikasikan sel nama berwarna kuning sebagai Koji. Simpan hasil JSON di luar repositori dengan izin terbatas; jangan commit workbook atau hasil ekstraksinya. Data peserta hanya disimpan di skema privat `photo_portal`.

Untuk migrasi data contoh lama, jalankan aplikasi versi baru terlebih dahulu, lalu jalankan [`db/migrations/001-remove-dummy-soji.sql`](db/migrations/001-remove-dummy-soji.sql) tanpa mengulang seed. Entri Soji yang sebelumnya ditandai sebagai contoh tetap ada beserta riwayat unggahannya dan dihitung seperti Soji lainnya. Versi lama aplikasi masih memerlukan kolom yang dihapus migrasi ini.

Kolom `soji_public` dipakai untuk persetujuan publikasi. Jika belum tersedia, jalankan salah satu migrasi penambah kolom: [`db/migrations/007-publish-soji.sql`](db/migrations/007-publish-soji.sql) atau [`db/migrations/002-publish-soji.sql`](db/migrations/002-publish-soji.sql). `db/migrations/003-revise-campus-roster.sql` mempertahankan unggahan saat memperbarui Koji UINMA dan memastikan lingkup kampus revisi tersedia; jangan mengulang seed. Impor roster lokal `db/private/import-soji.sql` tidak dilacak Git dan tidak boleh diunggah ke repositori atau Vercel.

### Cloudflare R2 dan migrasi Google Drive

1. Buat bucket khusus foto portal dengan kelas penyimpanan **Standard**. Biarkan `r2.dev` nonaktif. Buat token **Object Read & Write** khusus bucket itu. Isi `R2_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, dan `R2_SECRET_ACCESS_KEY` di environment server Vercel dan di `.env.local` untuk menjalankan migrasi. Gunakan bucket terpisah untuk pengujian.
2. Untuk database yang sudah ada, jalankan [`db/migrations/006-photo-storage-r2.sql`](db/migrations/006-photo-storage-r2.sql) sebelum deploy. Versi baru menyimpan unggahan baru di R2 dan masih bisa membaca foto lama di Drive. Pertahankan `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, dan `GOOGLE_DRIVE_REFRESH_TOKEN` selama masih ada referensi Drive.
3. Setelah versi baru aktif, jalankan `pnpm photo:migrate-r2` untuk menghitung referensi Drive tanpa mengubah data. Pastikan database, bucket, dan kredensial mengarah ke lingkungan yang sama. Jalankan `pnpm photo:migrate-r2 --apply` untuk menyalin foto lama. Skrip memverifikasi isi salinan sebelum mengubah referensi database; jurusan/jabatan, waktu unggah, dan file sumber di Drive tetap utuh. Ulangi bila ada kegagalan dan periksa hingga jumlah referensi Drive tersisa nol.
4. Uji foto lama dan unggahan baru dari `/upload-foto` dan `/admin-foto`. Pastikan admin dapat menghapus unggahan uji dan peserta dapat mengunggah ulang. Jika tidak ada lagi referensi Drive, kredensial Drive tidak diperlukan oleh portal ini. Salinan lama di Drive tetap privat; kelola retensinya secara terpisah. Jangan rollback ke versi sebelum dukungan R2 setelah ada referensi R2.

Untuk menyajikan foto langsung dari Cloudflare, hubungkan domain publik ke bucket khusus portal dan atur `R2_PUBLIC_ORIGIN=https://cdn.jumanji.id` di Vercel Production, lalu deploy ulang. Tautan foto R2 tidak kedaluwarsa dan dapat dibuka tanpa sesi; daftar nama dan perubahan unggahan tetap memerlukan akses portal. Jika variabel ini kosong atau foto masih di Drive, portal menggunakan pratinjau terautentikasi. Mengosongkan variabel tidak mematikan domain publik di Cloudflare.

Postgres menyimpan nama, peran, jurusan/jabatan, waktu unggah, dan referensi penyimpanan, bukan berkas gambar. Satu nama punya satu foto. Bagikan kode per kampus secara pribadi dan tentukan kapan foto dan data dikosongkan setelah acara.

## Pendaftaran webinar

Webinar sudah selesai: CTA dan halaman `/webinar` dihapus dari situs, dan `/webinar`
kini dialihkan ke beranda (`next.config.ts`). Kode formulir di `features/webinar/` tetap
disimpan bila ingin dipakai lagi.

Formulir `/webinar` meminta Nama, Instansi, dan tangkapan layar bukti mengikuti
Instagram Jumanji. Gambar hanya ditampilkan di perangkat peserta, tidak dikirim
atau diverifikasi. Google Sheets hanya menerima nama dan instansi. Setelah data
berhasil disimpan, peserta mendapat tautan untuk bergabung ke grup WhatsApp webinar
(`webinarWhatsApp` di `lib/site.ts`).

1. Buat spreadsheet privat dengan tab **Pendaftaran**. Isi `A1` dengan `Nama` dan `B1` dengan `Instansi`.
2. Aktifkan **Google Sheets API** di Google Cloud. Buat service account dan kunci JSON khusus untuk webinar. Bagikan spreadsheet ke `client_email` service account dengan akses **Editor**. Spreadsheet tidak perlu dipublikasikan.
3. Isi variabel berikut di Vercel → Project Settings → Environment Variables, atau di `.env.local` untuk pengembangan:
   - `WEBINAR_SPREADSHEET_ID`: bagian URL setelah `/spreadsheets/d/` dan sebelum `/edit`.
   - `WEBINAR_SHEET_TAB`: nama tab; default `Pendaftaran`.
   - `WEBINAR_GOOGLE_CLIENT_EMAIL` dan `WEBINAR_GOOGLE_PRIVATE_KEY`: nilai `client_email` dan `private_key` dari JSON. Jangan kirim kunci lewat chat atau commit ke Git. Kunci bisa memakai baris baru asli atau `\n`.
4. Deploy ulang (atau restart server lokal), kirim satu pendaftaran uji, dan pastikan satu baris baru muncul. Gunakan spreadsheet terpisah untuk Preview jika ingin menguji tanpa mencampur data peserta.

## Mode segera hadir

Set `SITE_COMING_SOON=true` di Vercel → Project Settings → Environment Variables (Production),
lalu deploy ulang. Situs publik, termasuk tautan langsung ke halaman kampus, akan diarahkan ke
`/segera-hadir`. `/upload-foto`, `/admin-foto`, dan API portal foto tetap berfungsi seperti biasa.
Halaman merchandise, admin merchandise, dan API pembayarannya juga tetap bisa diakses.
Set `SITE_COMING_SOON=false` atau hapus variabel, lalu deploy ulang untuk membuka kembali situs.
Untuk pengujian lokal, set variabel yang sama di `.env.local` dan restart server.

## Countdown

Hitung mundur di hero dikendalikan environment variable dan **default-nya mati**:

```bash
NEXT_PUBLIC_SHOW_COUNTDOWN=true
```

Saat mati, kartu tiket menampilkan “Save the date” + lokasi. Saat hidup, tampil hitung
mundur ke `2027-01-13T07:00:00+07:00` (ubah di `lib/site.ts`). Karena memakai
`NEXT_PUBLIC_*`, nilainya dibaca saat build — restart/rebuild setelah mengubahnya.

## Placeholder yang menunggu data

- **Maskot rusa** — `components/ui/deer-mascot.tsx` masih ilustrasi SVG sementara.
  Ganti dengan aset final (idealnya PNG/SVG transparan, proporsi persegi) dan pertahankan
  slot yang sama di hero.
- **Koordinator & booth** — `null` di data kampus otomatis tampil “Menyusul”.
- **Program studi** — array `programs` masih kosong; halaman detail menampilkan catatan
  bahwa daftar akan dilengkapi delegasi.
- **Rundown** — 6 slot contoh 07.00–13.00, ditandai draf.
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
- Lapisan supernova: `.paper-bg` menambahkan star field; `.nova-sky` memancarkan ray
  fan dari sudut kanan atas; `.nova` di hero menggabungkan ray fan, glow, orbit, dan
  dua bintang kecil yang mengelilingi maskot; `.nova-shock` memberi shockwave sekali
  saat halaman dibuka; `.nova-halo` memberi cincin ray di logo detail kampus; dan
  `.campus-card::after` menyalakan ray fan kecil di sudut kartu saat hover.
- Motion: hover/press 140–200 ms, reveal 600 ms, marquee 34 dtk, float 7 dtk,
  rotasi burst 44–140 dtk. Semua berhenti atau disederhanakan lewat
  `prefers-reduced-motion`.
- `app/globals.css` menaruh kelas komponen di `@layer components` supaya utility
  Tailwind tetap bisa menimpanya (mis. `hidden md:inline-flex` pada tombol).

## Catatan teknis

- `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching` (default
  Next 16 di repo ini). Halaman kampus memakai `generateStaticParams` untuk semua kampus terkonfirmasi.
- Logo kampus disajikan langsung sebagai WebP lossless, tanpa optimasi di server
  saat ada permintaan pertama. Simpan dua versi di `public/logos/`: `<slug>.webp`
  (maks. 132×132 px, untuk kartu dan header beranda) dan `<slug>-detail.webp`
  (maks. 288×288 px, untuk halaman detail). Pertahankan rasio dan transparansi;
  jangan perbesar gambar sumber. Logo daftar dimuat secara lazy.
- Halaman detail kampus mengembalikan 404 untuk slug yang tidak dikenal.
- Navigasi memakai `<Link>` tanpa reload atau fade halaman. Tautan detail kampus
  melakukan prefetch per slug. Dengan React `<ViewTransition>`, bingkai kartu
  melebar menjadi panel utama halaman detail tanpa meregangkan logo atau teks.
- Semua teks utama berbahasa Indonesia; `lang="id"` sudah diset

## Ide aktivitas hari-H

Section “Aktivitas” menampilkan konsep **paspor bintang**: satu kartu cetak per kelas
dengan satu slot per kampus, dicap di tiap booth, lalu kelas dengan cap terbanyak diumumkan saat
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
