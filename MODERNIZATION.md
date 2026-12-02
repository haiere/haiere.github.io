# Modernization Notes

Dokumen ini mencatat modernisasi bertahap (Sesi 1 sampai 5) pada situs
hajir.is-a.dev. Tujuannya menjaga identitas visual dan konten, sambil
memperbaiki struktur, aksesibilitas, SEO, dan performa.

## Ringkasan perubahan

- Sesi 2 (fondasi, SEO, aksesibilitas): sitemap dan robots ditambahkan,
  meta robots `noindex` dan deskripsi unik di 404, canonical di styleguide.
- Sesi 3 (CSS): `text-wrap` untuk heading dan paragraf, dukungan
  `prefers-contrast` dan `forced-colors`, `overscroll-behavior` di panel
  yang bisa di-scroll. Tidak ada nilai token yang diubah.
- Sesi 4 (performa dan interaksi): tombol back-to-top menggunakan `inert`
  saat tersembunyi agar tidak bisa difokus keyboard, scroll ke atas
  menghormati reduced motion, script `marked` memakai `defer`.
- Sesi 5 (integrasi dan QA): link ke `/connect` dan `/support` di menu
  mobile (drawer), footer, dan halaman 404. Kunci i18n baru untuk
  Indonesia dan Inggris.

## File yang diubah

- `index.html`: link drawer dan footer, `defer` untuk marked
- `i18n.js`: kunci `nav_connect` dan `nav_support` (id dan en)
- `script.js`: back-to-top (inert, reduced motion)
- `style.css`: blok CSS tambahan di akhir file
- `404.html`: meta description, robots noindex, link connect dan support
- `styleguide.html`: canonical

## File baru

- `robots.txt`, `sitemap.xml`, `MODERNIZATION.md`, `DEPLOYMENT.md`

## Keputusan teknis

- Tailwind CDN dan GSAP dipertahankan sesuai arahan. Tidak ada build step.
- Tidak ada `<dialog>` baru. Modal yang ada tetap berbasis `div` karena
  refactor JS di luar cakupan modernisasi kecil.
- Tidak ada link teks baru di navbar desktop karena header hanya berisi
  tombol ikon. Menambahkan teks akan mengubah desain navbar.
- Hero tidak diberi CTA ketiga karena sudah memiliki dua CTA.
- Tema aurora (`aurora.css`, `aurora.js`, token `#aurora-bg`, dan
  `--accent` di `style.css`) tidak diubah nilainya.

## Cara menjalankan

Tidak ada dependensi lokal. Jalankan server statis dari root repo, misalnya:

    python3 -m http.server 8000

Lalu buka http://localhost:8000. Untuk halaman `/connect` dan `/support`,
gunakan path `/connect/` dan `/support/` pada server lokal.

## Cara build

Tidak ada build step. File statis langsung dipublish dari root repo.

## Cara deploy

Lihat `DEPLOYMENT.md`.

## Checklist QA

- [x] Semua JavaScript lolos `node --check`
- [x] Tidak ada `id` ganda di `index.html`
- [x] Semua anchor `#...` di `index.html` mengarah ke id yang ada
- [x] JSON-LD valid
- [x] Tag HTML seimbang (`index.html`, `404.html`)
- [x] Semua kunci `data-i18n` ada di `i18n.js`
- [x] `sitemap.xml` valid
- [ ] Lighthouse mobile dan desktop (perlu browser)
- [ ] Pengujian keyboard dan screen reader (perlu browser)
- [ ] Visual regression di 360, 390, 768, 1024, 1280, 1440, 1920 px
- [ ] Mode gelap dan terang, serta reduced motion, dicek manual
- [ ] Bahasa Indonesia dan Inggris dicek di browser

## Catatan tema aurora

Tema aurora adalah identitas utama situs. Latar "Milky Way" dibangun dari
`aurora.css` dan `aurora.js`. Jangan mengubah warna, gradien, animasi,
glow, atau blur tanpa persetujuan pemilik.

## Catatan /connect dan /support

Kedua halaman harus tetap ada di root situs. Halaman ini dibiarkan apa adanya
pada modernisasi ini. Jangan dihapus atau dipindahkan.

## TODO untuk pemilik website

- Verifikasi bahwa email `isthajir@proton.me` adalah email yang dipakai.
- `support/index.html`: kartu PayPal masih berisi placeholder
  `paypal.me/username` dan berstatus `is-locked`. Isi link asli lalu hapus
  `is-locked`, atau biarkan terkunci.
- Pastikan semua link sosial media dan donasi di `/connect` dan `/support`
  adalah akun asli.
- Tambahkan SVG favicon jika ada aset yang dipilih.
- Pertimbangkan pin versi dan SRI untuk `marked` (jsDelivr), serta
  Tailwind dan GSAP, setelah versi yang dipakai dikonfirmasi.
