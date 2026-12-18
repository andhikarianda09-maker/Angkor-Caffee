# Angkor Coffee

Website full-stack Angkor Coffee dengan React/Vite, API Node.js, dashboard admin, dan penyimpanan Supabase.

## Deploy ke Vercel dan Supabase

1. Buat proyek di Supabase, lalu buka **SQL Editor**. Jalankan seluruh isi `supabase/schema.sql` untuk membuat tabel penyimpanan.
2. Dari pengaturan proyek Supabase, salin **Project URL** dan **service_role key**. Jangan gunakan atau publikasikan service role key di frontend.
3. Import repository GitHub `andhikarianda09-maker/Angkor-Caffee` ke Vercel. Gunakan branch `main` dan biarkan **Root Directory** kosong.
4. Di **Settings → Environment Variables** Vercel, tambahkan variabel berikut untuk Production (tambahkan Preview juga jika diperlukan):

   | Name | Value |
   | --- | --- |
   | `SUPABASE_URL` | Project URL Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role key Supabase |
   | `ADMIN_PASSWORD` | Password admin yang kuat |
   | `ADMIN_SESSION_SECRET` | Secret acak panjang untuk menandatangani sesi admin |

   Buat nilai acak untuk `ADMIN_SESSION_SECRET` dari terminal dengan `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Jangan masukkan secret ke Git atau kirim melalui chat.
5. Deploy dengan konfigurasi dari `vercel.json`: framework Vite, build `npm run build`, output `dist`, dan API serverless di `api/[...path].js`. Pilih Node.js 22 atau lebih baru jika pengaturan runtime tersedia.
6. Setelah deploy, uji `https://<domain-vercel>/api/health`, `https://<domain-vercel>/api/menu`, dan buka `/admin` untuk login.

Vercel menjalankan API sebagai serverless functions. Data pesanan, pesan kontak, dan perubahan harga/ketersediaan menu disimpan di tabel `angkor_records` Supabase. Sesi admin berupa cookie HttpOnly bertanda tangan dan berlaku 8 jam. Kunci service role hanya digunakan backend dan melewati RLS; jangan pernah menaruhnya pada variabel `VITE_*`.

## Menjalankan di komputer lokal

Gunakan Node.js 22 atau lebih baru.

```bash
npm install
npm run dev
```

Perintah tersebut menjalankan frontend Vite (`http://localhost:5173`) dan backend (`http://localhost:3001`) bersamaan. Jika `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` belum diatur, backend development memakai penyimpanan JSON lokal di `server/storage/`. Untuk mencoba Supabase secara lokal, atur kedua variabel tersebut sebelum `npm run dev`.

PowerShell:

```powershell
$env:ADMIN_PASSWORD = "password-admin-lokal"
$env:ADMIN_SESSION_SECRET = "secret-sesi-lokal-yang-panjang"
$env:SUPABASE_URL = "url-proyek-supabase"
$env:SUPABASE_SERVICE_ROLE_KEY = "service-role-key"
npm run dev
```

## Struktur folder

- `src/`, `public/`, `api/`, `server/`, `supabase/`, `scripts/` — kode website, API, dan konfigurasi backend.
- `docs/user-manual/` — User Manual dan screenshot pendukung; tidak digunakan atau dimasukkan ke build website.
- `dist/` — hasil build otomatis, tidak perlu diedit dan tidak disimpan di Git.
- `node_modules/` — dependensi lokal, dibuat oleh `npm install` dan tidak disimpan di Git.

## Fitur dan file yang mudah diedit

- `src/data.js` — nama menu, kategori, harga awal, dan rekomendasi.
- `src/menuCatalog.js` — gambar tiap menu.
- `src/config/site.js` — alamat, jam buka, dan tautan Google Maps.
- `src/AdminApp.jsx` dan `src/admin.css` — dashboard admin.
- `server/admin.js` — autentikasi admin dan endpoint dashboard.
- `server/index.js` — API dan validasi pesanan.
- `server/storage.js` — Supabase untuk hosting, JSON lokal untuk development.
- `supabase/schema.sql` — skema database yang harus dijalankan di Supabase.
- `api/[...path].js` — entry point API serverless Vercel.
- `vercel.json` — pengaturan build Vercel dan route `/admin`.
- `docs/user-manual/` — dokumen pendukung yang terpisah dari kode website.

## API

- `GET /api/health` — status backend.
- `GET /api/menu` — kategori dan menu.
- `POST /api/orders` — validasi harga server-side dan simpan pesanan.
- `POST /api/contact` — validasi dan simpan pesan kontak.
- `/api/admin/*` — API dashboard yang memerlukan sesi admin.

## Anggota kelompok

- Immanuel M. Siringoringo (251401113)
- Andhika Rianda Harahap (251401149)
- Zu Alfarizi Lubis (2514011098)
- Raziqul Athar (2514011035)
- Alwi Satria Manurung (201401029)
