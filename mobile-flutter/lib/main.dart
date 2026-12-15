import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'models/yukjajan_models.dart';
import 'providers/yukjajan_providers.dart';
import 'screens/buyer_home_screen.dart';
import 'screens/buyer_map_screen.dart';
import 'screens/seller_dashboard_screen.dart';
import 'services/location_foreground_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await LocationForegroundService.initialize();
  runApp(const ProviderScope(child: YukJajanApp()));
}

class YukJajanApp extends StatelessWidget {
  const YukJajanApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'YukJajan',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFFDF8F2),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFEA580C),
          primary: const Color(0xFFEA580C),
          surface: Colors.white,
        ),
      ),
      home: const YukJajanShell(),
    );
  }
}

class YukJajanShell extends ConsumerStatefulWidget {
  const YukJajanShell({super.key});

  @override
  ConsumerState<YukJajanShell> createState() => _YukJajanShellState();
}

class _YukJajanShellState extends ConsumerState<YukJajanShell> {
  int _buyerIndex = 0;

  @override
  Widget build(BuildContext context) {
    final mode = ref.watch(appModeProvider);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        title: Text(
          mode == AppMode.buyer ? 'YukJajan · Pembeli' : 'YukJajan · Pedagang',
          style: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 18,
            color: Color(0xFF0F172A),
          ),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: SegmentedButton<AppMode>(
              segments: const [
                ButtonSegment(value: AppMode.buyer, label: Text('Pembeli')),
                ButtonSegment(value: AppMode.seller, label: Text('Pedagang')),
              ],
              selected: {mode},
              onSelectionChanged: (val) {
                ref.read(appModeProvider.notifier).state = val.first;
              },
            ),
          ),
        ],
      ),
      body: mode == AppMode.seller
          ? const SellerDashboardScreen()
          : _buyerIndex == 0
              ? const BuyerHomeScreen()
              : const BuyerMapScreen(),
      bottomNavigationBar: mode == AppMode.buyer
          ? NavigationBar(
              selectedIndex: _buyerIndex,
              onDestinationSelected: (idx) => setState(() => _buyerIndex = idx),
              destinations: const [
                NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Beranda'),
                NavigationDestination(icon: Icon(Icons.map_outlined), label: 'Peta'),
              ],
            )
          : null,
    );
  }
}
