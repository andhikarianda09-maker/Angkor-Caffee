# Naskah Informasi dan Tutorial Aplikasi Angkor Coffee

Dokumen ini dapat dipakai sebagai naskah presentasi sekaligus panduan penggunaan aplikasi.

## 1. Naskah presentasi untuk 5 orang

Perkiraan durasi: 5–7 menit. Setiap orang membawakan satu bagian dan dapat bergantian saat demo aplikasi.

### Orang 1 — Pembukaan dan mitra

Selamat pagi/siang. Kami akan memperkenalkan aplikasi website Angkor Coffee. Mitra atau objek usaha yang ditampilkan dalam aplikasi ini adalah Angkor Coffee, yang berlokasi di Jl. Nanggarjati No. 02, Sidorame Timur, Kecamatan Medan Perjuangan, Kota Medan, Sumatera Utara. Pelanggan dapat melihat informasi lokasi dan membuka petunjuk arah melalui Google Maps.

Aplikasi ini dibuat sebagai media digital untuk membantu pelanggan mengenal cafe, melihat menu, dan mengirim pesanan dengan lebih praktis. Selain website untuk pelanggan, aplikasi juga memiliki dashboard admin untuk membantu pengelola memperbarui menu dan memantau pesanan.

**Penghubung:** “Selanjutnya, teman saya akan menjelaskan bagian-bagian aplikasi dan teknologi yang digunakan.”

### Orang 2 — Penjelasan aplikasi dan backend

Aplikasi memiliki dua bagian utama. Pertama, website publik yang digunakan pelanggan. Kedua, dashboard admin yang digunakan pengelola. Frontend dibuat menggunakan React dan Vite, sedangkan backend dibuat menggunakan Node.js dan menyediakan API.

Backend menyediakan katalog menu, memvalidasi data pesanan, menghitung total berdasarkan harga di server, dan menyimpan pesanan serta pesan kontak. Data untuk versi ini disimpan dalam file JSON pada server. Karena itu, aplikasi sudah terhubung antara frontend dan backend, tetapi belum menggunakan database.

**Penghubung:** “Berikutnya, kita akan melihat fitur yang bisa digunakan pelanggan.”

### Orang 3 — Fitur pelanggan dan pemesanan

Pada website publik, pelanggan dapat melihat informasi Angkor Coffee, galeri, jam buka yang tercantum, alamat, dan tautan Google Maps. Katalog berisi 52 menu dari kategori kopi, teh dan mocktail, makanan dan camilan, serta menu tambahan. Pelanggan dapat mencari menu, memilih kategori, melihat foto ilustrasi, dan menambahkan item ke keranjang.

Untuk memesan, pelanggan memilih atau memasukkan nomor meja, memeriksa keranjang, mengisi nama dan catatan bila diperlukan, lalu mengirim pesanan. Backend menyimpan pesanan dan aplikasi menampilkan kode serta QR ringkasan untuk ditunjukkan kepada kasir. QR ini bukan pembayaran digital; pembayaran tetap dilakukan terpisah di kasir.

**Penghubung:** “Selain fitur pemesanan, aplikasi juga menyediakan rekomendasi dan alat untuk pengelola.”

### Orang 4 — Chatbot dan dashboard admin

Chatbot membantu menyarankan menu dengan mencocokkan kata kunci seperti “manis”, “dingin”, “kopi kuat”, “tanpa kopi”, dan “camilan” dengan tag menu. Chatbot ini menggunakan aturan sederhana, bukan layanan AI eksternal.

Pengelola dapat masuk ke dashboard melalui alamat `/admin`. Di sana admin dapat melihat ringkasan dan daftar pesanan, mengubah status pesanan seperti Diterima atau Disiapkan, mengubah harga menu, menandai menu tersedia atau habis, dan membaca pesan yang dikirim melalui formulir kontak. Akses dashboard membutuhkan password yang dikonfigurasi pada backend.

**Penghubung:** “Untuk menutup presentasi, teman saya akan memperagakan alur penggunaan dan menjelaskan batasan aplikasi.”

### Orang 5 — Demo, batasan, dan penutup

Dalam demo ini, pertama-tama kita memilih nomor meja. Setelah itu kita mencari menu dan menambahkannya ke keranjang. Kita dapat mengubah jumlah pesanan, mengisi nama pemesan, lalu mengirim pesanan. Setelah diterima backend, kode dan QR ringkasan muncul untuk ditunjukkan kepada kasir.

Aplikasi saat ini belum menyediakan pembayaran online atau pengiriman pesan kontak otomatis melalui email. Pesan kontak disimpan pada backend agar admin dapat membacanya. Penyimpanan JSON sesuai untuk prototipe atau satu instance kecil; untuk operasional lebih besar, aplikasi dapat dikembangkan dengan database, notifikasi, beberapa akun admin, dan integrasi pembayaran.

Demikian penjelasan aplikasi Angkor Coffee dari kelompok kami. Terima kasih atas perhatian Bapak/Ibu dan teman-teman.

## 2. Ringkasan fitur dan batasan

| Bagian | Fungsi |
| --- | --- |
| Website publik | Informasi Angkor Coffee, menu, galeri, alamat, dan Google Maps. |
| Katalog | Menampilkan 52 menu, foto ilustrasi, pencarian, kategori, harga, serta status tersedia/habis. |
| Keranjang dan pesanan | Pelanggan memilih nomor meja, mengatur jumlah item, mengisi nama/catatan, lalu mengirim pesanan. |
| QR pesanan | Aplikasi menampilkan kode/QR ringkasan pesanan untuk ditunjukkan ke kasir. QR ini bukan bukti pembayaran. |
| Chatbot | Memberi rekomendasi menu berdasarkan kata kunci dan tag. |
| Dashboard admin | Login, ringkasan data, pemrosesan status pesanan, pengaturan harga/ketersediaan menu, dan daftar pesan kontak. |
| Formulir kontak | Pesan disimpan backend agar dapat dibaca admin; belum otomatis dikirim melalui email. |
| Backend | API Node.js menyediakan katalog, memvalidasi input dan harga, lalu menyimpan pesanan, perubahan menu, serta pesan. |

**Batasan yang perlu disampaikan:** aplikasi belum memiliki payment gateway, pengiriman email otomatis, banyak akun/role admin, atau database. Data tersimpan sebagai file JSON pada server, sehingga instalasi ini ditujukan sebagai prototipe atau penggunaan satu instance. Pembayaran dilakukan terpisah di kasir. Sesi admin berlaku hingga 8 jam dan berakhir ketika backend dimulai ulang.

## 3. Tutorial pelanggan

1. Buka website Angkor Coffee melalui tautan yang diberikan pengelola.
2. Buka bagian **QR Order**. Jika tidak masuk melalui QR meja, masukkan nomor meja sesuai nomor yang ada di cafe, lalu pilih **Gunakan meja ini**.
3. Buka bagian **Menu**. Gunakan tombol kategori atau kolom pencarian untuk menemukan minuman/makanan.
4. Pilih **Tambah** pada menu yang diinginkan. Menu yang ditandai **Habis** tidak dapat ditambahkan.
5. Buka keranjang dari tombol keranjang di navigasi. Periksa item dan jumlahnya; gunakan tombol `+` atau `−` jika perlu.
6. Isi nama pemesan dan catatan bila diperlukan, lalu pilih **Kirim Pesanan**.
7. Setelah backend menerima pesanan, aplikasi menampilkan kode dan QR ringkasan pesanan. Tunjukkan kepada kasir untuk konfirmasi dan pembayaran.
8. Pembayaran online belum tersedia, jadi QR pesanan tidak memproses pembayaran.

### Cara membuka lokasi

Pada bagian **Location**, pilih tombol **Petunjuk arah di Google Maps**. Tautan lokasi: <https://maps.app.goo.gl/nz5NyACwPri4PzMJ9>.

## 4. Tutorial admin

### Menjalankan aplikasi dalam mode development

Dari folder `angkor-react`, atur password admin di PowerShell sebelum memulai aplikasi:

```powershell
$env:ADMIN_PASSWORD = "gunakan-password-kuat"
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan API di `http://localhost:3001`. Password tidak memiliki nilai bawaan; jangan menaruh password asli ke source code atau Git.

### Mengelola dashboard

1. Buka `http://localhost:5173/admin`.
2. Masukkan password admin yang telah diatur di terminal backend.
3. Di tab **Pesanan**, lihat nomor pesanan, meja, rincian item, total, nama, dan catatan. Gunakan pilihan status untuk memperbarui pesanan: Baru masuk, Diterima, Disiapkan, Siap diantar, Selesai, atau Dibatalkan.
4. Di tab **Menu**, cari menu, ubah harga atau ketersediaannya, lalu pilih **Simpan**. Menu yang ditandai habis tidak dapat dipesan. Pengunjung yang sedang membuka halaman publik perlu memuat ulang halaman untuk mengambil perubahan terbaru.
5. Di tab **Pesan kontak**, baca pesan pelanggan dan gunakan tautan email untuk membalas secara manual.
6. Pilih **Muat ulang** untuk mengambil data terbaru, atau **Keluar** untuk mengakhiri sesi.

## 5. Catatan pengelola dan pengembangan

- Menu dasar, kategori, dan harga awal dapat diedit di `src/data.js`.
- Foto menu dikelola di `src/menuCatalog.js`.
- Alamat, jam buka, dan tautan peta dapat diedit di `src/config/site.js`.
- Password admin harus diberikan melalui variabel lingkungan `ADMIN_PASSWORD`.
- Pesanan, pesan kontak, dan override menu disimpan pada folder `server/storage/`. File data tersebut tidak dimasukkan Git.
- Untuk operasional produksi, disarankan memindahkan data ke database, memakai HTTPS, menambahkan backup, dan menetapkan prosedur pengelolaan akun admin.
