import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/yukjajan_models.dart';
import '../providers/yukjajan_providers.dart';

class BuyerHomeScreen extends ConsumerWidget {
  const BuyerHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final sellersAsync = ref.watch(nearbySellersProvider);
    final selectedCatId = ref.watch(selectedCategoryIdProvider);

    return RefreshIndicator(
      onRefresh: () => ref.read(nearbySellersProvider.notifier).refresh(),
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            decoration: InputDecoration(
              hintText: 'Cari bakso, beras, sayur, warung...',
              prefixIcon: const Icon(Icons.search),
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(14),
                borderSide: const BorderSide(color: Color(0xFFCBD5E1)),
              ),
            ),
            onChanged: (value) {
              ref.read(searchQueryProvider.notifier).state = value;
            },
          ),
          const SizedBox(height: 12),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _CategoryChip(
                  label: 'Semua',
                  selected: selectedCatId == null,
                  onTap: () => ref.read(selectedCategoryIdProvider.notifier).state = null,
                ),
                _CategoryChip(
                  label: 'Makanan',
                  selected: selectedCatId == 1,
                  onTap: () => ref.read(selectedCategoryIdProvider.notifier).state = 1,
                ),
                _CategoryChip(
                  label: 'Sayur',
                  selected: selectedCatId == 2,
                  onTap: () => ref.read(selectedCategoryIdProvider.notifier).state = 2,
                ),
                _CategoryChip(
                  label: 'Minuman',
                  selected: selectedCatId == 3,
                  onTap: () => ref.read(selectedCategoryIdProvider.notifier).state = 3,
                ),
                _CategoryChip(
                  label: 'Toko',
                  selected: selectedCatId == 4,
                  onTap: () => ref.read(selectedCategoryIdProvider.notifier).state = 4,
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Buka di dekatmu',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w800,
              color: Color(0xFF0F172A),
            ),
          ),
          const SizedBox(height: 10),
          sellersAsync.when(
            loading: () => const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: CircularProgressIndicator(),
              ),
            ),
            error: (err, _) => Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Text('Gagal memuat pedagang: $err'),
              ),
            ),
            data: (sellers) {
              if (sellers.isEmpty) {
                return const Card(
                  child: Padding(
                    padding: EdgeInsets.all(20),
                    child: Text('Belum ada pedagang di sekitar lokasimu.'),
                  ),
                );
              }
              return Column(
                children: sellers
                    .map((seller) => _SellerCard(seller: seller))
                    .toList(),
              );
            },
          ),
        ],
      ),
    );
  }
}

class _CategoryChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _CategoryChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: selected,
        onSelected: (_) => onTap(),
        selectedColor: const Color(0xFFEA580C),
        labelStyle: TextStyle(
          color: selected ? Colors.white : const Color(0xFF0F172A),
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }
}

class _SellerCard extends StatelessWidget {
  final SellerModel seller;

  const _SellerCard({required this.seller});

  Color _badgeColor() {
    switch (seller.statusCode) {
      case 'BUKA':
        return const Color(0xFF16A34A);
      case 'LIVE':
        return const Color(0xFFEA580C);
      case 'TUTUP':
        return const Color(0xFFDC2626);
      case 'LOKASI_LAMA':
        return const Color(0xFF64748B);
      default:
        return const Color(0xFFB45309);
    }
  }

  Future<void> _openWhatsApp() async {
    final text = Uri.encodeComponent(
      'Halo ${seller.businessName}, saya lihat di YukJajan, apakah jualannya masih buka dan stoknya tersedia?',
    );
    final url = Uri.parse('https://wa.me/${seller.whatsapp}?text=$text');
    await launchUrl(url, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final distanceLabel = '${seller.distanceMeters.round()} m';
    final typeLabel =
        seller.sellerType == SellerType.keliling ? 'Keliling' : 'Menetap';

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      color: Colors.white,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: Color(0xFFE2E8F0)),
      ),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        seller.businessName,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: Color(0xFF0F172A),
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '$typeLabel · ${seller.categoryName} · $distanceLabel',
                        style: const TextStyle(
                          fontSize: 13,
                          color: Color(0xFF475569),
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: _badgeColor(),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    seller.statusLabel,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w800,
                      fontSize: 11,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: Text(
                    seller.landmark,
                    style: const TextStyle(fontSize: 12, color: Color(0xFF475569)),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                ElevatedButton.icon(
                  onPressed: _openWhatsApp,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF16A34A),
                    foregroundColor: Colors.white,
                    minimumSize: const Size(44, 44),
                  ),
                  icon: const Icon(Icons.chat, size: 16),
                  label: const Text('WhatsApp'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
