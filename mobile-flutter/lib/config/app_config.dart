class AppConfig {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000/api',
  );

  // Koordinat Kampus 2 Universitas Harapan Bangsa (UHB) Purwokerto
  static const double defaultLat = -7.4167;
  static const double defaultLng = 109.2665;
}
