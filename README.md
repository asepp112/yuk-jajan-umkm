# YukJajan: Aplikasi Support UMKM (*"Cek Dulu, Baru Jajan!"*)

Platform penemuan pedagang lokal di sekitar **Kampus 2 Universitas Harapan Bangsa (UHB), Purwokerto** yang menghubungkan pembeli dengan pedagang menetap (warung, toko sembako) dan pedagang keliling (bakso, sayur, roti, es dawet, cilok).

YukJajan **bukan marketplace** dengan keranjang belanja atau checkout internal—pembeli memastikan status buka/tutup, posisi terkini, daftar menu & harga, lalu langsung datang ke lokasi atau menghubungi pedagang lewat WhatsApp/Telepon.

---

## Struktur Proyek

```text
.
├── src/                  # Prototipe Web Interaktif (React + TypeScript + Tailwind CSS)
│   ├── components/
│   │   ├── buyer/        # Mode Pembeli (Beranda, Peta, Detail, Favorit, Notif, Akun)
│   │   ├── merchant/     # Mode Pedagang (Dashboard Konek, Produk, Jualan, Promosi, Akun)
│   │   └── admin/        # Admin Web (7 Menu Moderasi & Iklan)
│   ├── data/             # Data awal Purwokerto & preset gambar produk
│   └── utils/            # Logika status/geofence, unit test, & kompresi gambar klien
├── backend-laravel/      # Backend Laravel 12 REST API + Sanctum (MySQL 8 + Rate Limiting)
├── mobile-flutter/       # Aplikasi Mobile Flutter / Dart (Riverpod, Google Maps, Foreground Service)
├── docs/SRS_v1_0.md      # Spesifikasi Kebutuhan Perangkat Lunak (SRS) & Kontrak API
└── .env.example          # Contoh variabel lingkungan Web Prototype
```

---

## 1. Menjalankan Web Prototype (`src`)

Prototipe web menyatukan **Mode Pembeli**, **Mode Pedagang**, dan **Admin Web** dalam satu tampilan interaktif dengan penyimpanan lokal (`localStorage`).

### Prasyarat
- Node.js `>= 20` & `npm`

### Konfigurasi `.env`
Salin contoh berkas lingkungan di root proyek:
```bash
cp .env.example .env
```
Isi variabel bila dibutuhkan:
```env
GEMINI_API_KEY="OPSIONAL_KUNCI_GEMINI"
APP_URL="http://localhost:3000"
```

### Menjalankan Secara Lokal
```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan di port 3000
npm run dev

# 3. Jalankan unit test logika bisnis & status
npx tsx --test src/utils/yukjajanLogic.test.ts

# 4. Pemeriksaan tipe TypeScript & build produksi
npm run lint
npm run build
```
Akses aplikasi di `http://localhost:3000`. Gunakan switcher di bagian atas layar untuk berpindah antara **Mode Pembeli**, **Mode Pedagang**, dan **Admin Web**.

---

## 2. Menjalankan Backend Laravel 12 REST API (`backend-laravel`)

Direktori `backend-laravel/` berisi skema migrasi MySQL 8, model Eloquent, seeder data Purwokerto, controller REST API + Sanctum, dan konfigurasi *rate limiting* (`AppServiceProvider.php` + `routes/api.php`).

### Prasyarat
- PHP `>= 8.2`, Composer, MySQL 8, dan Redis (opsional untuk cache & deduplikasi cepat)

### Konfigurasi `.env`
```bash
composer create-project laravel/laravel yukjajan-api
cd yukjajan-api
composer require laravel/sanctum
php artisan install:api

# Salin isi folder backend-laravel/ dari repo ini ke dalam proyek yukjajan-api/
cp ../backend-laravel/.env.example .env
```
Sesuaikan `.env`:
```env
APP_NAME=YukJajan
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=yukjajan
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost,127.0.0.1
FCM_SERVER_KEY=
SEED_DEMO_PASSWORD=isi_sandi_demo_lokal
```

### Migrasi, Seeder & Menjalankan Server
```bash
php artisan key:generate
php artisan migrate --seed --seeder=PurwokertoSeeder
php artisan serve --port=8000
```

### Aturan Rate Limiting Endpoint Sensitif
- **Login / OTP (`POST /api/login`, `POST /api/register`)** → middleware `throttle:otp-login`: maksimum **5 percobaan/menit** dan **20/jam** per kombinasi nomor HP + alamat IP (mengembalikan HTTP `429` saat melebihi batas).
- **Penghitung Klik WhatsApp (`POST /api/sellers/{id}/wa-click`)** → middleware `throttle:wa-click`: maksimum **10 permintaan/menit** per akun/IP + ID pedagang, dilengkapi deduplikasi cache **5 menit** agar klik berulang tidak memanipulasi statistik pedagang.

---

## 3. Menjalankan Aplikasi Mobile Flutter (`mobile-flutter`)

Aplikasi Android/iOS dibangun dengan **Riverpod**, **Google Maps Flutter**, dan **Android Foreground Location Service** untuk fitur **Pedagang Konek**.

### Prasyarat
- Flutter SDK `>= 3.22` & Dart `>= 3.4`
- Android Studio / Android SDK + Emulator atau perangkat fisik Android

### Konfigurasi API & Google Maps Key
1. Pastikan variabel `MAPS_API_KEY` disiapkan untuk manifest Android (`android/app/build.gradle`):
   ```gradle
   manifestPlaceholders = [MAPS_API_KEY: System.getenv("MAPS_API_KEY") ?: "MASUKKAN_KEY_MAPS_ANDA"]
   ```
   Atau jalankan langsung dengan environment variable:
   ```bash
   export MAPS_API_KEY="MASUKKAN_GOOGLE_MAPS_API_KEY"
   ```
2. Arahkan alamat API Laravel (`10.0.2.2:8000` untuk Android Emulator atau IP LAN untuk HP fisik) menggunakan `--dart-define=API_BASE_URL`:

```bash
cd mobile-flutter
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api
```

### Catatan Izin Lokasi Latar Depan
- `FOREGROUND_SERVICE` dan `FOREGROUND_SERVICE_LOCATION` telah dideklarasikan di `android/app/src/main/AndroidManifest.xml`.
- Lokasi latar depan **hanya berjalan** saat pedagang keliling menyalakan **Pedagang Konek**, menampilkan notifikasi permanen yang dapat dihentikan satu ketukan, dan mengirim pembaruan adaptif (20 detik saat bergerak, 90 detik saat berhenti).
