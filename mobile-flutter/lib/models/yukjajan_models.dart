enum AppMode { buyer, seller }

enum SellerType { menetap, keliling }

enum StockStatus { tersedia, habis }

enum MovementState { moving, stopped }

class ProductModel {
  final int id;
  final int sellerId;
  final int categoryId;
  final String name;
  final int price;
  final String unit;
  final StockStatus stockStatus;

  const ProductModel({
    required this.id,
    required this.sellerId,
    required this.categoryId,
    required this.name,
    required this.price,
    required this.unit,
    required this.stockStatus,
  });

  factory ProductModel.fromJson(Map<String, dynamic> json) {
    return ProductModel(
      id: json['id'] as int,
      sellerId: json['seller_id'] as int,
      categoryId: json['category_id'] as int,
      name: json['name'] as String,
      price: (json['price'] as num).toInt(),
      unit: json['unit'] as String,
      stockStatus: (json['stock_status'] == 'habis')
          ? StockStatus.habis
          : StockStatus.tersedia,
    );
  }
}

class SellerModel {
  final int id;
  final String businessName;
  final String? subCategory;
  final String categoryName;
  final SellerType sellerType;
  final String phone;
  final String whatsapp;
  final String usualHours;
  final String landmark;
  final double latitude;
  final double longitude;
  final double distanceMeters;
  final bool? isOpenToday;
  final bool konekActive;
  final MovementState movementState;
  final String statusCode;
  final String statusLabel;
  final int? secondsAgo;
  final List<ProductModel> products;

  const SellerModel({
    required this.id,
    required this.businessName,
    this.subCategory,
    required this.categoryName,
    required this.sellerType,
    required this.phone,
    required this.whatsapp,
    required this.usualHours,
    required this.landmark,
    required this.latitude,
    required this.longitude,
    required this.distanceMeters,
    this.isOpenToday,
    required this.konekActive,
    required this.movementState,
    required this.statusCode,
    required this.statusLabel,
    this.secondsAgo,
    this.products = const [],
  });

  factory SellerModel.fromJson(Map<String, dynamic> json) {
    final computed = (json['computed_status'] as Map<String, dynamic>?) ?? {};
    final category = (json['category'] as Map<String, dynamic>?) ?? {};
    final rawProducts = (json['products'] as List<dynamic>?) ?? [];

    return SellerModel(
      id: json['id'] as int,
      businessName: json['business_name'] as String,
      subCategory: json['sub_category'] as String?,
      categoryName: (category['name'] as String?) ?? 'Umum',
      sellerType: json['seller_type'] == 'keliling'
          ? SellerType.keliling
          : SellerType.menetap,
      phone: json['phone'] as String,
      whatsapp: json['whatsapp'] as String,
      usualHours: (json['usual_hours'] as String?) ?? '-',
      landmark: (json['landmark'] as String?) ?? 'Purwokerto',
      latitude: ((json['latitude'] as num?) ?? -7.4167).toDouble(),
      longitude: ((json['longitude'] as num?) ?? 109.2665).toDouble(),
      distanceMeters: ((json['distance_meters'] as num?) ?? 0).toDouble(),
      isOpenToday: json['is_open_today'] as bool?,
      konekActive: (json['konek_active'] as bool?) ?? false,
      movementState: json['movement_state'] == 'moving'
          ? MovementState.moving
          : MovementState.stopped,
      statusCode: (computed['code'] as String?) ?? 'BELUM_KONFIRMASI',
      statusLabel: (computed['label'] as String?) ?? 'BELUM KONFIRMASI',
      secondsAgo: computed['seconds_ago'] as int?,
      products: rawProducts
          .map((e) => ProductModel.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
