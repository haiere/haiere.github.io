# Deployment

## Build

- Build command: tidak ada (situs statis)
- Output directory: `.` (root repo)
- Node.js: tidak diperlukan untuk build. Dipakai hanya untuk pengecekan
  `node --check` saat pengembangan.

## Environment variables

Tidak ada. Jangan menyimpan secret, API key, token, atau kredensial di repo.

## Platform

Repo memiliki file `CNAME` (`hajir.is-a.dev`), `_redirects`, dan `_vercel`
(berisi verifikasi domain). Platform pasti belum dikonfirmasi dari berkas
ini. Periksa dashboard hosting sebelum deploy.

- Jika memakai GitHub Pages: pastikan `CNAME` terbaca dan HTTPS aktif.
  `_redirects` dan `_vercel` tidak dipakai oleh GitHub Pages.
- Jika memakai Netlify: `_redirects` akan dibaca. Pastikan aturan redirect
  `https://haiere.github.io/*` ke `https://hajir.is-a.dev/:splat` tetap sesuai.
- Jika memakai Vercel: pastikan verifikasi domain di `_vercel` selesai.

## Cara verifikasi domain

1. Tambahkan domain `hajir.is-a.dev` di pengaturan custom domain platform.
2. Atur DNS (CNAME atau A record) sesuai instruksi platform.
3. Tunggu sertifikat HTTPS aktif.
4. Buka `https://hajir.is-a.dev/` dan pastikan halaman tampil.

## Checklist post-deploy

- [ ] `https://hajir.is-a.dev/` tampil dengan tema aurora
- [ ] `https://hajir.is-a.dev/connect` dan `/support` dapat dibuka
- [ ] `https://hajir.is-a.dev/404` (URL acak) menampilkan halaman 404 dengan link
- [ ] `https://hajir.is-a.dev/robots.txt` dan `/sitemap.xml` dapat dibuka
- [ ] Redirect dari `haiere.github.io` ke domain custom berfungsi
- [ ] Tombol bahasa (id dan en) berfungsi
- [ ] Menu mobile dan drawer dapat dibuka, ditutup, dan dinavigasi keyboard
- [ ] Tidak ada error di console browser
- [ ] Lighthouse mobile dan desktop dijalankan ulang
