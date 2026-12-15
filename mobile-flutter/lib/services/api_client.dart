import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/app_config.dart';
import '../models/yukjajan_models.dart';

class YukJajanApiClient {
  final http.Client _client;
  String? _token;

  YukJajanApiClient({http.Client? client, String? token})
      : _client = client ?? http.Client(),
        _token = token;

  void setToken(String? token) {
    _token = token;
  }

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        if (_token != null && _token!.isNotEmpty)
          'Authorization': 'Bearer $_token',
      };

  Future<Map<String, dynamic>> login({
    required String phone,
    required String password,
  }) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/login'),
      headers: _headers,
      body: jsonEncode({'phone': phone, 'password': password}),
    );
    return _decodeResponse(res);
  }

  Future<Map<String, dynamic>> register({
    required String name,
    required String phone,
    required String password,
    bool registerAsSeller = false,
    String? businessName,
    String? sellerType,
    int? categoryId,
  }) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/register'),
      headers: _headers,
      body: jsonEncode({
        'name': name,
        'phone': phone,
        'password': password,
        'register_as_seller': registerAsSeller,
        if (businessName != null) 'business_name': businessName,
        if (sellerType != null) 'seller_type': sellerType,
        if (categoryId != null) 'category_id': categoryId,
      }),
    );
    return _decodeResponse(res);
  }

  Future<List<SellerModel>> fetchNearbySellers({
    required double lat,
    required double lng,
    int radiusMeters = 3000,
    int? categoryId,
    String? query,
  }) async {
    final uri = Uri.parse('${AppConfig.apiBaseUrl}/sellers/nearby').replace(
      queryParameters: {
        'lat': lat.toString(),
        'lng': lng.toString(),
        'radius_meters': radiusMeters.toString(),
        if (categoryId != null) 'category_id': categoryId.toString(),
        if (query != null && query.trim().isNotEmpty) 'q': query.trim(),
      },
    );

    final res = await _client.get(uri, headers: _headers);
    final data = _decodeResponse(res);
    final list = (data['data'] as List<dynamic>?) ?? [];
    return list
        .map((item) => SellerModel.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<SellerModel> updateDailyStatus({required bool isOpenToday}) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/seller/daily-status'),
      headers: _headers,
      body: jsonEncode({'is_open_today': isOpenToday}),
    );
    final data = _decodeResponse(res);
    return SellerModel.fromJson(data['seller'] as Map<String, dynamic>);
  }

  Future<SellerModel> startSellerLocation({
    required double lat,
    required double lng,
    required MovementState movementState,
  }) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/seller/location/start'),
      headers: _headers,
      body: jsonEncode({
        'latitude': lat,
        'longitude': lng,
        'movement_state': movementState.name,
      }),
    );
    final data = _decodeResponse(res);
    return SellerModel.fromJson(data['seller'] as Map<String, dynamic>);
  }

  Future<void> updateSellerLocation({
    required double lat,
    required double lng,
    required MovementState movementState,
  }) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/seller/location/update'),
      headers: _headers,
      body: jsonEncode({
        'latitude': lat,
        'longitude': lng,
        'movement_state': movementState.name,
      }),
    );
    _decodeResponse(res);
  }

  Future<void> stopSellerLocation() async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/seller/location/stop'),
      headers: _headers,
    );
    _decodeResponse(res);
  }

  Future<void> toggleFavorite({
    required String type,
    required int id,
    required bool save,
  }) async {
    if (save) {
      final res = await _client.post(
        Uri.parse('${AppConfig.apiBaseUrl}/favorites'),
        headers: _headers,
        body: jsonEncode({'favoritable_type': type, 'favoritable_id': id}),
      );
      _decodeResponse(res);
    } else {
      final res = await _client.delete(
        Uri.parse('${AppConfig.apiBaseUrl}/favorites/$type/$id'),
        headers: _headers,
      );
      _decodeResponse(res);
    }
  }

  Future<void> updateProductStock({
    required int productId,
    required StockStatus stockStatus,
  }) async {
    final res = await _client.put(
      Uri.parse('${AppConfig.apiBaseUrl}/products/$productId'),
      headers: _headers,
      body: jsonEncode({'stock_status': stockStatus.name}),
    );
    _decodeResponse(res);
  }

  Future<void> registerDeviceToken({
    required String fcmToken,
    required String platform,
    required int radiusMeters,
    required String filterMode,
  }) async {
    final res = await _client.post(
      Uri.parse('${AppConfig.apiBaseUrl}/devices/token'),
      headers: _headers,
      body: jsonEncode({
        'token': fcmToken,
        'platform': platform,
        'radius_meters': radiusMeters,
        'filter_mode': filterMode,
      }),
    );
    _decodeResponse(res);
  }

  Map<String, dynamic> _decodeResponse(http.Response res) {
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw Exception(decoded['message'] ?? 'Permintaan API gagal (${res.statusCode})');
    }
    return decoded;
  }
}
