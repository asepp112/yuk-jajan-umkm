# YukJajan — Backend Laravel 12 REST API + Sanctum (MySQL 8)

Backend REST API terpisah untuk aplikasi **YukJajan** dengan autentikasi **Laravel Sanctum**, skema **MySQL 8**, dan seeder data Purwokerto (sekitar Kampus 2 UHB).

## Struktur Berkas
- `.env.example` — Konfigurasi MySQL 8, Sanctum, dan FCM.
- `database/migrations/2026_01_01_000001_create_yukjajan_tables.php` — Skema `users`, `personal_access_tokens`, `categories`, `sellers`, `products`, `favorites`, `device_tokens`, dan `notification_cooldowns` (jeda 60 menit).
- `database/seeders/PurwokertoSeeder.php` — Data awal Warung Bu Tini, Bakso Mas Budi, Roti Pak Joko, Es Dawet Bu Sri, Toko Sembako Pak Hadi, dan Sayur Segar Mbak Yuni.
- `app/Models/` — Model Eloquent lengkap dengan status kesegaran lokasi (`BUKA`, `LIVE`, `TUTUP`, `LOKASI_LAMA`, `BELUM_KONFIRMASI`).
- `app/Http/Controllers/Api/` — Controller tervalidasi untuk auth, lokasi Pedagang Konek (tanpa menyimpan jejak perjalanan), pencarian Haversine terdekat, produk, favorit, dan token perangkat.
- `routes/api.php` — Daftar endpoint `/api/*`.

## Cara Menjalankan di Proyek Laravel 12 Baru
```bash
composer create-project laravel/laravel yukjajan-api
cd yukjajan-api
composer require laravel/sanctum
php artisan install:api
# Salin isi folder backend-laravel/ ke proyek yukjajan-api
cp .env.example .env
php artisan key:generate
php artisan migrate --seed --seeder=PurwokertoSeeder
php artisan serve
```
