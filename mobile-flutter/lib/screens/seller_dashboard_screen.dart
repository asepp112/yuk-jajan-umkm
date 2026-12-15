import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/yukjajan_models.dart';
import '../providers/yukjajan_providers.dart';

class SellerDashboardScreen extends ConsumerWidget {
  const SellerDashboardScreen({super.key});

  String _formatDuration(Duration d) {
    String two(int n) => n.toString().padLeft(2, '0');
    return '${two(d.inHours)}:${two(d.inMinutes.remainder(60))}:${two(d.inSeconds.remainder(60))}';
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final session = ref.watch(konekSessionProvider);
    final notifier = ref.read(konekSessionProvider.notifier);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: Color(0xFFE2E8F0)),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Jualan hari ini',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 6),
                Text(
                  session.isOpenToday
                      ? 'Lapak aktif dan terlihat oleh pembeli sekitar.'
                      : 'Lapak sedang tutup hari ini.',
                  style: const TextStyle(color: Color(0xFF475569)),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: () =>
                        notifier.toggleDailyOpen(!session.isOpenToday),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: session.isOpenToday
                          ? const Color(0xFFDC2626)
                          : const Color(0xFF16A34A),
                      foregroundColor: Colors.white,
                    ),
                    child: Text(
                      session.isOpenToday
                          ? 'Tutup Jualan Hari Ini'
                          : 'Aktifkan Jualan Hari Ini',
                      style: const TextStyle(fontWeight: FontWeight.w800),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          color: session.isKonekActive ? const Color(0xFFFFF7ED) : Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(
              color: session.isKonekActive
                  ? const Color(0xFFEA580C)
                  : const Color(0xFFE2E8F0),
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Pedagang Konek (GPS Live)',
                      style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                    ),
                    if (session.isKonekActive)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFEA580C),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          _formatDuration(session.elapsed),
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  session.isKonekActive
                      ? (session.movementState == MovementState.moving
                          ? 'Interval GPS adaptif: 15–30 detik (Sedang bergerak)'
                          : 'Interval GPS adaptif: 60–120 detik (Sedang berhenti)')
                      : 'Nyalakan saat mulai berkeliling agar pembeli mendapat kabar.',
                  style: const TextStyle(color: Color(0xFF475569)),
                ),
                if (session.errorMessage != null) ...[
                  const SizedBox(height: 8),
                  Text(
                    session.errorMessage!,
                    style: const TextStyle(
                      color: Color(0xFFDC2626),
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: session.isKonekActive
                      ? ElevatedButton.icon(
                          onPressed: () => notifier.stopKonek(),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFFDC2626),
                            foregroundColor: Colors.white,
                          ),
                          icon: const Icon(Icons.stop_circle_outlined),
                          label: const Text(
                            'Berhenti berbagi lokasi',
                            style: TextStyle(fontWeight: FontWeight.w800),
                          ),
                        )
                      : ElevatedButton.icon(
                          onPressed: () async {
                            final prefs = await SharedPreferences.getInstance();
                            final token = prefs.getString('sanctum_token') ?? '';
                            await notifier.startKonek(token);
                          },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFFEA580C),
                            foregroundColor: Colors.white,
                          ),
                          icon: const Icon(Icons.sensors),
                          label: const Text(
                            'Mulai berbagi lokasi',
                            style: TextStyle(fontWeight: FontWeight.w800),
                          ),
                        ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
