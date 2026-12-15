import 'dart:async';
import 'dart:ui';
import 'package:flutter_background_service/flutter_background_service.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/yukjajan_models.dart';
import 'api_client.dart';

const String _notificationChannelId = 'yukjajan_pedagang_konek';
const int _notificationId = 8842;

class LocationForegroundService {
  static Future<void> initialize() async {
    final service = FlutterBackgroundService();

    const AndroidNotificationChannel channel = AndroidNotificationChannel(
      _notificationChannelId,
      'Pedagang Konek YukJajan',
      description: 'Menampilkan status berbagi lokasi pedagang keliling secara langsung.',
      importance: Importance.low,
    );

    final notificationsPlugin = FlutterLocalNotificationsPlugin();
    await notificationsPlugin
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>()
        ?.createNotificationChannel(channel);

    await service.configure(
      androidConfiguration: AndroidConfiguration(
        onStart: _onStart,
        autoStart: false,
        isForegroundMode: true,
        notificationChannelId: _notificationChannelId,
        initialNotificationTitle: 'YukJajan · Pedagang Konek Aktif',
        initialNotificationContent: 'Berbagi lokasi terbaru ke pembeli sekitar...',
        foregroundServiceNotificationId: _notificationId,
        foregroundServiceTypes: [AndroidForegroundType.location],
      ),
      iosConfiguration: IosConfiguration(
        autoStart: false,
        onForeground: _onStart,
      ),
    );
  }

  static Future<Position> ensureLocationPermissionAndFetch() async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw Exception('GPS perangkat belum aktif. Aktifkan lokasi terlebih dahulu.');
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied ||
        permission == LocationPermission.deniedForever) {
      throw Exception('Izin lokasi diperlukan untuk menyalakan Pedagang Konek.');
    }

    return Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
    );
  }

  static Future<void> startKonek(String sanctumToken) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('sanctum_token', sanctumToken);

    final service = FlutterBackgroundService();
    final running = await service.isRunning();
    if (!running) {
      await service.startService();
    }
  }

  static Future<void> stopKonek() async {
    final service = FlutterBackgroundService();
    service.invoke('stop_service');
  }
}

@pragma('vm:entry-point')
Future<void> _onStart(ServiceInstance service) async {
  DartPluginRegistrant.ensureInitialized();

  final prefs = await SharedPreferences.getInstance();
  final token = prefs.getString('sanctum_token');
  final api = YukJajanApiClient(token: token);

  Timer? adaptiveTimer;

  Future<void> sendPing() async {
    try {
      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
      );
      final isMoving = pos.speed > 0.8; // > ~3 km/jam dianggap bergerak
      final movement = isMoving ? MovementState.moving : MovementState.stopped;

      await api.updateSellerLocation(
        lat: pos.latitude,
        lng: pos.longitude,
        movementState: movement,
      );

      if (service is AndroidServiceInstance) {
        service.setForegroundNotificationInfo(
          title: 'YukJajan · Pedagang Konek Aktif',
          content: isMoving
              ? 'Sedang bergerak · Lokasi diperbarui tiap 20 detik'
              : 'Sedang berhenti · Hemat baterai (90 detik)',
        );
      }

      // Jadwal interval adaptif: 20 detik saat bergerak, 90 detik saat berhenti
      adaptiveTimer?.cancel();
      adaptiveTimer = Timer(
        Duration(seconds: isMoving ? 20 : 90),
        sendPing,
      );
    } catch (_) {
      adaptiveTimer?.cancel();
      adaptiveTimer = Timer(const Duration(seconds: 30), sendPing);
    }
  }

  service.on('stop_service').listen((_) {
    adaptiveTimer?.cancel();
    service.stopSelf();
  });

  await sendPing();
}
