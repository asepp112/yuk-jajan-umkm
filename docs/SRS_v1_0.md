# Software Requirements Specification (SRS) v1.0 — YukJajan: Aplikasi Support UMKM

**Tagline:** *"Cek Dulu, Baru Jajan!"*  
**Area Pilot Project:** Sekitar Kampus 2 Universitas Harapan Bangsa (UHB), Dukuhwaluh, Kembaran, Purwokerto (30 Pedagang, 100 Pembeli).

---

## 1. Tujuan & Prinsip Inti Produk
- **Tujuan Tunggal:** Membantu pembeli memastikan status buka/tutup pedagang lokal (menetap maupun keliling), mengetahui posisi terkini serta jaraknya dalam meter, mengecek daftar dagangan, harga, dan ketersediaan stok (`Tersedia` / `Habis`), lalu menghubungi langsung via WhatsApp/Telepon atau datang ke lokasi dan membayar langsung di tempat.
- **Tanpa Checkout Internal:** Aplikasi tidak menyediakan keranjang belanja, checkout, kurir pengiriman, maupun payment gateway untuk transaksi produk.
- **Satu Akun, Multi-Mode:** Satu sistem akun mendukung perpindahan mulus antara `Mode Pembeli` dan `Mode Pedagang` tanpa pendaftaran ulang, disertai `Admin Web` untuk verifikasi dan moderasi.
- **Aturan Status Konsisten:**
  - `BUKA` (Hijau): Pedagang menetap aktif hari ini.
  - `LIVE` (Oranye): Pedagang keliling dengan sesi *Pedagang Konek* aktif dan pembaruan GPS segar.
  - `LOKASI LAMA` (Abu-abu): Sesi *Pedagang Konek* aktif namun pembaruan GPS tertunda/terputus (*"terakhir terlihat X menit lalu"*), wajib diberi keterangan perkiraan titik terakhir.
  - `BELUM KONFIRMASI` (Kuning): Pedagang belum mengonfirmasi status jualan hari ini.
  - `TUTUP` (Merah): Pedagang sedang tutup/tidak keliling hari ini; sistem menampilkan saran alternatif pedagang serupa yang buka di dekatnya.
- **Privasi & Efisiensi Baterai:**
  - Lokasi pembeli tidak pernah dipublikasikan ke pengguna lain atau pedagang.
  - Pembeli hanya melihat posisi terbaru pedagang keliling (tanpa jejak rute/riwayat perjalanan).
  - *Pedagang Konek* menggunakan *foreground service* dengan indikator aktif dan tombol **Berhenti berbagi lokasi** yang selalu mudah dijangkau.
  - Interval GPS adaptif: **15–30 detik** saat bergerak, **60–120 detik** saat berhenti.

---

## 2. Alur Pengguna Utama (User Flows) & Edge Cases

### 2.1 Alur Pembeli
1. Membuka Beranda (`Sekitar Kampus 2 UHB, Purwokerto`), mencari produk/pedagang atau mengetuk chip kategori (`Semua`, `Makanan`, `Sayur`, `Minuman`, `Toko`).
2. Melihat banner promo lokal aktif (*Promo Minggu Ini · 300 m*) serta daftar pedagang terurut berdasarkan status operasional dan jarak terdekat.
3. Membuka tab **Peta** untuk melihat pin pedagang berdasarkan jenis & status, lalu mengetuk pin untuk melihat kartu ringkas dan masuk ke halaman **Detail Pedagang**.
4. Di **Detail Pedagang**, memeriksa status hari ini, waktu pembaruan terakhir, daftar produk beserta stok (`Tersedia`/`Habis`), lalu mengetuk **WhatsApp** (pesan otomatis cek stok), **Telepon**, atau **Arahkan**.
5. Menyimpan pedagang/produk ke **Favorit** dan mengatur radius notifikasi (`100 m`, `300 m`, `500 m`, `1 km`) serta preferensi kategori di tab **Notif** & **Akun**.

### 2.2 Alur Pedagang (Menetap & Keliling)
1. Masuk ke `Mode Pedagang` dan langsung disambut pada **Dashboard** (*"Halo, [Nama Usaha]!"*) dengan ringkasan statistik (`Favorit`, `Dilihat`, `Klik WA`).
2. Menyalakan sakelar besar **Jualan hari ini** (`BUKA` untuk menetap).
3. Khusus pedagang keliling: menekan **Mulai berbagi lokasi** pada panel **Pedagang Konek**, memantau timer sesi & interval GPS adaptif (`Sedang Bergerak` 15–30 dtk / `Sedang Berhenti` 60–120 dtk), dan menekan tombol merah **Berhenti berbagi lokasi** saat selesai.
4. Mengubah stok produk (`Tersedia` ↔ `Habis`) dengan 1 ketukan langsung dari **Stok Produk Cepat** di Dashboard maupun tab **Produk** (CRUD harga & produk).
5. Mengaktifkan paket **Promosi Lokal** berbayar (7 Hari Rp 15.000 atau 30 Hari Rp 49.000) pada tab **Promosi** untuk tampil di banner utama Beranda Pembeli.

### 2.3 Penanganan Kasus Khusus (Edge Cases)
1. **Pedagang `TUTUP`:** Pembeli yang membuka detail pedagang berstatus `TUTUP` tidak menemui jalan buntu; aplikasi langsung menampilkan bagian **"Alternatif buka di dekatmu"** berisi maksimal 2 pedagang terdekat dengan kategori serupa yang sedang `BUKA` atau `LIVE`.
2. **GPS Terputus (`LOKASI LAMA`):** Jika koordinat pedagang keliling tidak masuk melewati ambang waktu (misalnya 25 menit), badge berubah ke abu-abu `LOKASI LAMA` dengan teks *"terakhir terlihat 25 menit lalu"* dan label peringatan di peta/detail *(perkiraan titik terakhir — harap konfirmasi lewat WhatsApp sebelum mendatangi)*.
3. **Pencegahan Spam Notifikasi (Cooldown 60 Menit):** Sistem memfilter notifikasi kedekatan hanya jika (a) notifikasi aktif, (b) pedagang berstatus operasional (`BUKA`/`LIVE`) dan bukan `LOKASI_LAMA`, (c) jarak berada dalam radius pilihan pembeli, (d) cocok dengan filter Favorit/Kategori, dan (e) jeda **>= 60 menit** sejak notifikasi terakhir dari pedagang yang sama.

---

## 3. Arsitektur Referensi Produksi
- **Aplikasi Mobile:** Flutter / Dart (Riverpod state management, Google Maps SDK, Android Foreground Location Service untuk *Pedagang Konek*, izin lokasi pembeli dapat ditunda/diubah).
- **Backend REST API:** Laravel 12 + Laravel Sanctum (autentikasi OTP / Nomor HP, otorisasi peran Pembeli/Pedagang/Admin).
- **Basis Data & Cache:** MySQL 8 (relasional + koordinat lokasi terbaru pedagang), Redis (cache lokasi real-time, geofence state, dan cooldown notifikasi 60 menit).
- **Real-Time & Notifikasi:** Laravel Reverb (WebSocket sinkronisasi status/posisi) & Firebase Cloud Messaging (FCM push notification kedekatan).
- **Admin Web:** Laravel + Livewire dengan 7 menu utama (`Ringkasan`, `Pengguna`, `Pedagang`, `Kategori`, `Produk`, `Iklan`, `Laporan`).

---

## 4. Spesifikasi Modul P0 MVP & Kriteria Penerimaan

| Modul | Cakupan Fungsional | Kriteria Penerimaan (Acceptance Criteria) |
| :--- | :--- | :--- |
| **M1. Akun & Multi-Mode** | OTP HP/Sanctum, switch Pembeli ↔ Pedagang, preferensi kategori & izin lokasi | Pengguna dapat berpindah mode tanpa daftar ulang; izin lokasi dapat ditunda tanpa memblokir pencarian. |
| **M2. Penemuan & Pencarian Pembeli** | Pencarian instan, filter kategori, pengurutan jarak & status, saran alternatif saat `TUTUP` | Pencarian/filter merespons < 200 ms pada data lokal; status `TUTUP` menampilkan alternatif buka serupa. |
| **M3. Peta & Privasi Lokasi** | Pin warna per status, kartu ringkas bawah, tanpa jejak rute, penanda `LOKASI LAMA` | Jejak perjalanan pedagang tidak dirender; lokasi pembeli tidak diekspos; klik pin membuka kartu ringkas. |
| **M4. Detail & Kontak Langsung** | Info usaha, stok `Tersedia`/`Habis`, tombol WA (pesan otomatis), Telepon, Arahkan | Tidak ada keranjang/checkout; klik WA mencatat metrik `Klik WA` pedagang & membuka template pesan stok. |
| **M5. Dashboard Pedagang & Konek** | Toggle `Jualan hari ini`, *Pedagang Konek* foreground + Stop, stok cepat, CRUD produk, riwayat sesi | Perubahan buka/tutup/stok langsung sinkron ke daftar, peta, dan detail Pembeli serta metrik Admin. |
| **M6. Geofence & Cooldown Notif** | Radius `100 m`–`1 km`, filter favorit/kategori, aturan jeda 60 menit per pedagang | Notifikasi ditolak jika di luar radius, bukan favorit/kategori target, atau masih dalam cooldown 60 menit. |
| **M7. Admin Web (7 Menu)** | Ringkasan, Pengguna, Pedagang (verifikasi), Kategori, Produk, Iklan (7/30 hari), Laporan | Admin dapat memverifikasi/menangguhkan pedagang, mengatur kategori, moderasi stok, menayangkan iklan, dan menyelesaikan laporan. |

---

## 5. Daftar Endpoint REST API (Laravel 12 + Sanctum)

### Autentikasi & Profil Pembeli/Akun
- `POST /api/register` — Registrasi akun baru berbasis nomor HP / OTP (`throttle:otp-login`: maks. 5 permintaan/menit & 20/jam per kombinasi nomor HP + IP).
- `POST /api/login` — Login OTP / kata sandi & penerbitan token Sanctum (`throttle:otp-login`: maks. 5 percobaan/menit per kombinasi nomor HP + IP; jeda kirim ulang OTP 60 detik; HTTP `429` saat terlampaui).
- `POST /api/logout` — Revokasi token aktif.
- `GET /api/me` — Mengambil profil pengguna, mode aktif, dan preferensi kategori.
- `PUT /api/buyer/preferences` — Memperbarui preferensi kategori & pengaturan radius notifikasi.
- `POST /api/devices/token` — Registrasi token FCM perangkat untuk push notification kedekatan.

### Penemuan Pembeli, Peta & Favorit
- `GET /api/sellers/nearby` — Daftar pedagang sekitar (filter `category`, `q`, `lat`, `lng`, `radius_m`) beserta status terhitung & jarak meter.
- `GET /api/sellers/{id}` — Detail lengkap pedagang, daftar produk/stok, serta alternatif buka terdekat jika `TUTUP`.
- `GET /api/products` — Pencarian produk lintas pedagang (filter kategori & ketersediaan stok).
- `GET /api/favorites` — Mengambil daftar pedagang favorit dan produk favorit pengguna.
- `POST /api/favorites/toggle` — Tambah/hapus pedagang atau produk dari daftar favorit.
- `POST /api/sellers/{id}/wa-click` — Mencatat interaksi klik tombol WhatsApp untuk statistik pedagang (`throttle:wa-click`: maks. 10 permintaan/menit per akun/IP + target pedagang, disertai deduplikasi 5 menit di Redis/Cache untuk mencegah spam & manipulasi metrik).

### Operasional Pedagang & Pedagang Konek
- `POST /api/seller/daily-status` — Mengubah status `Jualan hari ini` (`is_open_today`: true/false).
- `POST /api/seller/location/start` — Memulai sesi *Pedagang Konek* (foreground service aktif).
- `POST /api/seller/location/update` — Mengirim koordinat terbaru & `movement_state` (`moving` 15–30s / `stopped` 60–120s).
- `POST /api/seller/location/stop` — Menghentikan sesi *Pedagang Konek* dan menyimpan ringkasan durasi ke riwayat sesi pribadi pedagang.
- `GET /api/seller/konek-history` — Daftar riwayat sesi *Pedagang Konek* (privat untuk pemilik lapak).
- `POST /api/seller/products` / `PUT /api/seller/products/{id}` / `DELETE /api/seller/products/{id}` — CRUD produk & ubah stok cepat (`Tersedia`/`Habis`).
- `POST /api/seller/promos` — Pengajuan/aktivasi slot promosi lokal 7 hari atau 30 hari.

### Admin Web (Moderasi & Master Data)
- `GET /api/admin/overview` — Ringkasan metrik pilot project & status pedagang aktif.
- `PATCH /api/admin/merchants/{id}/verification` — Verifikasi (`Aktif`) atau penangguhan (`Ditangguhkan`) pedagang.
- `PATCH /api/admin/buyers/{id}/status` — Aktivasi/penangguhan akun pembeli.
- `GET /api/admin/categories` / `POST /api/admin/categories` / `PATCH /api/admin/categories/{id}` — Pengelolaan kategori aktif.
- `GET /api/admin/products` — Daftar produk lintas pedagang untuk moderasi stok/harga.
- `PATCH /api/admin/promos/{merchantId}` — Penayangan atau penonaktifan slot iklan banner Beranda.
- `GET /api/admin/reports` / `PATCH /api/admin/reports/{id}/resolve` — Penanganan laporan pembeli.
