# Angkor Coffee

Website Angkor Coffee dengan frontend React/Vite dan backend Node.js. Backend
menggunakan modul bawaan Node, jadi tidak memerlukan framework atau database
untuk menjalankan versi awal ini.

## Menjalankan di komputer lokal

Gunakan Node.js 18 atau lebih baru.

```bash
npm install
npm run dev
```

Perintah tersebut menjalankan frontend Vite dan API backend bersamaan.
Frontend tersedia di `http://localhost:5173`, sedangkan API di
`http://localhost:3001/api`.

Perintah terpisah bila diperlukan:

```bash
npm run dev:web
npm run dev:api
```

## Build dan jalankan

```bash
npm run build
npm start
```

Backend melayani hasil build frontend dan API pada port `3001` secara default.
Atur port dengan variabel lingkungan `PORT`. Lokasi penyimpanan JSON dapat
diubah dengan `ANGKOR_STORAGE_DIR`.

## Dashboard admin

Buka `http://localhost:5173/admin` saat development atau `/admin` pada situs
yang sudah di-build. Password wajib disetel sebelum backend dijalankan; tidak
ada password admin bawaan.

PowerShell:

```powershell
$env:ADMIN_PASSWORD = "gunakan-password-kuat"
npm run dev
```

Dashboard dapat melihat pesanan dan pesan kontak, mengubah status pesanan,
serta mengubah harga dan ketersediaan menu. Sesi admin memakai cookie HttpOnly,
berlaku 8 jam, dan berakhir saat backend dimulai ulang. Jangan masukkan password
ke source code atau Git.

## Lokasi untuk diedit

- `src/data.js` — nama menu, kategori, harga, dan rekomendasi.
- `src/menuCatalog.js` — foto menu. Urutan foto mengikuti urutan menu di
  `src/data.js`; aplikasi memeriksa agar jumlah keduanya selalu cocok.
- `src/config/site.js` — alamat, jam buka, dan tautan Google Maps.
- `src/AdminApp.jsx` dan `src/admin.css` — antarmuka dashboard admin.
- `server/admin.js` — login, sesi, dan API khusus admin.
- `server/index.js` — API publik, validasi, dan penyajian frontend.
- `server/storage.js` — penyimpanan data lokal dalam format JSON.

## Anggota kelompok

- Immanuel M. Siringoringo (251401113)
- Andhika Rianda Harahap (251401149)
- Zu Alfarizi Lubis (2514011098)
- Raziqul Athar (2514011035)
- Alwi Satria Manurung (201401029)

## API

- `GET /api/health` — status backend.
- `GET /api/menu` — kategori dan katalog menu.
- `POST /api/orders` — validasi harga di backend dan simpan pesanan.
- `POST /api/contact` — validasi dan simpan pesan kontak.
- `/api/admin/*` — API dashboard yang memerlukan sesi admin.

Pesanan, pesan kontak, dan perubahan menu disimpan di `server/storage/` dan
tidak dibaca melalui endpoint publik. File data tersebut dikecualikan dari Git
karena dapat berisi informasi pelanggan. Penyimpanan JSON ini cocok untuk demo
atau satu instance kecil; untuk penggunaan produksi/multi-instance, pindahkan
penyimpanan ke basis data dan tambahkan autentikasi serta perlindungan spam.
