import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../config/app_config.dart';
import '../models/yukjajan_models.dart';
import '../services/api_client.dart';
import '../services/location_foreground_service.dart';

final apiClientProvider = Provider<YukJajanApiClient>((ref) {
  return YukJajanApiClient();
});

final appModeProvider = StateProvider<AppMode>((ref) => AppMode.buyer);

final searchQueryProvider = StateProvider<String>((ref) => '');
final selectedCategoryIdProvider = StateProvider<int?>((ref) => null);

final nearbySellersProvider =
    AsyncNotifierProvider<NearbySellersNotifier, List<SellerModel>>(
  NearbySellersNotifier.new,
);

class NearbySellersNotifier extends AsyncNotifier<List<SellerModel>> {
  @override
  Future<List<SellerModel>> build() async {
    final api = ref.read(apiClientProvider);
    final query = ref.watch(searchQueryProvider);
    final catId = ref.watch(selectedCategoryIdProvider);

    return api.fetchNearbySellers(
      lat: AppConfig.defaultLat,
      lng: AppConfig.defaultLng,
      categoryId: catId,
      query: query,
    );
  }

  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() => build());
  }
}

class KonekSessionState {
  final bool isOpenToday;
  final bool isKonekActive;
  final Duration elapsed;
  final MovementState movementState;
  final String? errorMessage;

  const KonekSessionState({
    this.isOpenToday = false,
    this.isKonekActive = false,
    this.elapsed = Duration.zero,
    this.movementState = MovementState.stopped,
    this.errorMessage,
  });

  KonekSessionState copyWith({
    bool? isOpenToday,
    bool? isKonekActive,
    Duration? elapsed,
    MovementState? movementState,
    String? errorMessage,
  }) {
    return KonekSessionState(
      isOpenToday: isOpenToday ?? this.isOpenToday,
      isKonekActive: isKonekActive ?? this.isKonekActive,
      elapsed: elapsed ?? this.elapsed,
      movementState: movementState ?? this.movementState,
      errorMessage: errorMessage,
    );
  }
}

final konekSessionProvider =
    StateNotifierProvider<KonekSessionNotifier, KonekSessionState>((ref) {
  return KonekSessionNotifier(ref.read(apiClientProvider));
});

class KonekSessionNotifier extends StateNotifier<KonekSessionState> {
  final YukJajanApiClient _api;
  Timer? _sessionTimer;

  KonekSessionNotifier(this._api) : super(const KonekSessionState());

  Future<void> toggleDailyOpen(bool isOpen) async {
    await _api.updateDailyStatus(isOpenToday: isOpen);
    if (!isOpen && state.isKonekActive) {
      await stopKonek();
    }
    state = state.copyWith(isOpenToday: isOpen, errorMessage: null);
  }

  Future<void> startKonek(String sanctumToken) async {
    try {
      final pos =
          await LocationForegroundService.ensureLocationPermissionAndFetch();
      await _api.startSellerLocation(
        lat: pos.latitude,
        lng: pos.longitude,
        movementState: MovementState.moving,
      );
      await LocationForegroundService.startKonek(sanctumToken);

      _sessionTimer?.cancel();
      _sessionTimer = Timer.periodic(const Duration(seconds: 1), (_) {
        state = state.copyWith(
          elapsed: state.elapsed + const Duration(seconds: 1),
        );
      });

      state = state.copyWith(
        isOpenToday: true,
        isKonekActive: true,
        elapsed: Duration.zero,
        movementState: MovementState.moving,
        errorMessage: null,
      );
    } catch (e) {
      state = state.copyWith(errorMessage: e.toString());
    }
  }

  Future<void> stopKonek() async {
    _sessionTimer?.cancel();
    await LocationForegroundService.stopKonek();
    await _api.stopSellerLocation();
    state = state.copyWith(
      isKonekActive: false,
      elapsed: Duration.zero,
      movementState: MovementState.stopped,
    );
  }

  @override
  void dispose() {
    _sessionTimer?.cancel();
    super.dispose();
  }
}
