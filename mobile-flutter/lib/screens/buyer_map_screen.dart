import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/app_config.dart';
import '../models/yukjajan_models.dart';
import '../providers/yukjajan_providers.dart';

class BuyerMapScreen extends ConsumerStatefulWidget {
  const BuyerMapScreen({super.key});

  @override
  ConsumerState<BuyerMapScreen> createState() => _BuyerMapScreenState();
}

class _BuyerMapScreenState extends ConsumerState<BuyerMapScreen> {
  SellerModel? _selectedSeller;

  double _markerHue(SellerModel seller) {
    if (seller.sellerType == SellerType.menetap) {
      return seller.statusCode == 'BUKA'
          ? BitmapDescriptor.hueGreen
          : BitmapDescriptor.hueRed;
    }
    if (seller.statusCode == 'LIVE') {
      return BitmapDescriptor.hueOrange;
    }
    if (seller.statusCode == 'TUTUP') {
      return BitmapDescriptor.hueRed;
    }
    return BitmapDescriptor.hueAzure; // Lokasi lama / belum konfirmasi
  }

  String _freshnessText(SellerModel seller) {
    final sec = seller.secondsAgo;
    if (sec == null) return 'Jam biasa ${seller.usualHours}';
    if (sec < 60) return 'diperbarui $sec detik lalu';
    return 'terakhir terlihat ${(sec / 60).floor()} menit lalu';
  }

  Future<void> _openDirections(SellerModel seller) async {
    final uri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=${seller.latitude},${seller.longitude}',
    );
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final sellersAsync = ref.watch(nearbySellersProvider);

    return sellersAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => Center(child: Text('Gagal memuat peta: $err')),
      data: (sellers) {
        // Hanya posisi terbaru (tidak menampilkan polyline jejak perjalanan)
        final markers = sellers.map((seller) {
          return Marker(
            markerId: MarkerId('seller_${seller.id}'),
            position: LatLng(seller.latitude, seller.longitude),
            icon: BitmapDescriptor.defaultMarkerWithHue(_markerHue(seller)),
            infoWindow: InfoWindow(
              title: seller.businessName,
              snippet: '${seller.statusLabel} · ${seller.distanceMeters.round()} m',
            ),
            onTap: () => setState(() => _selectedSeller = seller),
          );
        }).toSet();

        return Stack(
          children: [
            GoogleMap(
              initialCameraPosition: const CameraPosition(
                target: LatLng(AppConfig.defaultLat, AppConfig.defaultLng),
                zoom: 15.5,
              ),
              myLocationEnabled: true,
              myLocationButtonEnabled: true,
              markers: markers,
            ),
            if (_selectedSeller != null)
              Positioned(
                left: 16,
                right: 16,
                bottom: 16,
                child: Card(
                  color: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                _selectedSeller!.businessName,
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ),
                            Text(
                              _selectedSeller!.statusLabel,
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                color: Color(0xFFEA580C),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${_selectedSeller!.distanceMeters.round()} m · ${_freshnessText(_selectedSeller!)}',
                          style: const TextStyle(
                            fontSize: 13,
                            color: Color(0xFF475569),
                          ),
                        ),
                        const SizedBox(height: 12),
                        SizedBox(
                          width: double.infinity,
                          height: 48,
                          child: ElevatedButton.icon(
                            onPressed: () => _openDirections(_selectedSeller!),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFFEA580C),
                              foregroundColor: Colors.white,
                            ),
                            icon: const Icon(Icons.directions),
                            label: const Text('Arahkan ke Lokasi'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}
