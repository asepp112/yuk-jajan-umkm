# YukJajan — Aplikasi Mobile Flutter (Pembeli & Pedagang)

Aplikasi Flutter/Dart terpisah menggunakan **Riverpod** untuk state management, **Google Maps**, dan **Foreground Location Service** (`flutter_background_service` + `geolocator`) untuk fitur **Pedagang Konek**.

## Struktur Berkas
- `pubspec.yaml` — Dependensi (`flutter_riverpod`, `google_maps_flutter`, `geolocator`, `flutter_background_service`, `flutter_local_notifications`, `http`, `url_launcher`).
- `android/app/src/main/AndroidManifest.xml` — Izin lokasi latar depan (`FOREGROUND_SERVICE_LOCATION`) dan placeholder `${MAPS_API_KEY}`.
- `lib/config/app_config.dart` — Membaca `API_BASE_URL` melalui `--dart-define`.
- `lib/models/yukjajan_models.dart` — Model `SellerModel`, `ProductModel`, dan status kesegaran lokasi.
- `lib/services/api_client.dart` — Klien REST API terintegrasi Laravel Sanctum (`/api/register`, `/api/login`, `/api/seller/*`, `/api/sellers/nearby`, `/api/products`, `/api/favorites`, `/api/devices/token`).
- `lib/services/location_foreground_service.dart` — Layanan lokasi latar depan dengan interval GPS adaptif (20 detik saat bergerak, 90 detik saat berhenti).
- `lib/providers/yukjajan_providers.dart` — Provider Riverpod untuk mode Pembeli/Pedagang dan sesi Pedagang Konek.
- `lib/screens/` — Layar Beranda Pembeli, Peta Google Maps Kampus 2 UHB Purwokerto, dan Dashboard Pedagang.

## Cara Menjalankan
```bash
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api
```
Untuk Google Maps Android, atur `MAPS_API_KEY` di `android/app/build.gradle` (`manifestPlaceholders = [MAPS_API_KEY: System.getenv("MAPS_API_KEY") ?: ""]`).
