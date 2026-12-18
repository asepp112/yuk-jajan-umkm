export type AppRole = 'pembeli' | 'pedagang' | 'admin';

export type BuyerTab = 'beranda' | 'peta' | 'favorit' | 'notif' | 'akun';
export type MerchantTab = 'dashboard' | 'produk' | 'jualan' | 'promosi' | 'akun';
export type AdminTab =
  | 'ringkasan'
  | 'pengguna'
  | 'pedagang'
  | 'kategori'
  | 'produk'
  | 'iklan'
  | 'laporan';

export type MerchantType = 'Menetap' | 'Keliling';

export type CategoryFilter = 'Semua' | 'Makanan' | 'Sayur' | 'Minuman' | 'Toko';

export type StockStatus = 'Tersedia' | 'Habis';

export type ComputedStatusCode =
  | 'BUKA'
  | 'LIVE'
  | 'TUTUP'
  | 'LOKASI_MULAI_LAMA'
  | 'LOKASI_LAMA'
  | 'BELUM_KONFIRMASI';

export interface ProductItem {
  id: string;
  merchantId: string;
  name: string;
  category: Exclude<CategoryFilter, 'Semua'>;
  price: number;
  unit: string;
  stock: StockStatus;
  imageUrl?: string;
}

export type MovementState = 'moving' | 'stopped';

export interface MapCoordinate {
  x: number; // percentage 0..100 on UHB Purwokerto map
  y: number; // percentage 0..100 on UHB Purwokerto map
  landmark: string;
}

export type VerificationStatus = 'Aktif' | 'Menunggu' | 'Ditangguhkan';

export type PromoStatus =
  | 'Nonaktif'
  | 'Menunggu Pembayaran'
  | 'Diverifikasi Admin'
  | 'Aktif'
  | 'Ditolak';

export interface MerchantPromo {
  active: boolean;
  status: PromoStatus;
  packageName: '7 Hari' | '30 Hari' | null;
  headline: string;
  subtext: string;
  pricePerPeriod?: number;
  proofImageUrl?: string;
  proofSizeInfo?: string;
  proofSubmittedAtMs?: number;
  expiresAtMs?: number;
  rejectionReason?: string;
}

export interface Merchant {
  id: string;
  name: string;
  ownerName: string;
  subCategory: string;
  category: Exclude<CategoryFilter, 'Semua'>;
  type: MerchantType;
  distanceMeters: number;
  usualHours: string; // e.g., "06:00 – 21:00 WIB" or "Keliling pagi–sore"
  phone: string;
  whatsapp: string;
  isOpenToday: boolean | null; // null = belum konfirmasi
  pedagangKonekActive: boolean;
  konekSessionStartedAt: number | null; // epoch ms
  movementState: MovementState;
  lastUpdatedSecondsAgo: number;
  location: MapCoordinate;
  imageUrl?: string;
  favoritesCount: number;
  viewsCount: number;
  waClicksCount: number;
  promoClicksCount: number;
  verificationStatus: VerificationStatus;
  promo: MerchantPromo;
  konekHistory?: Array<{
    id: string;
    dateLabel: string;
    durationLabel: string;
    areaLabel: string;
  }>;
  products: ProductItem[];
}

export interface BuyerPreferences {
  preferredCategories: Array<Exclude<CategoryFilter, 'Semua'>>;
  locationPermission: 'granted' | 'deferred';
}

export type RadiusOption = 100 | 300 | 500 | 1000;
export type BuyerRadiusFilter = RadiusOption | null;
export type NotificationFilterMode = 'favorit' | 'kategori' | 'semua';

export interface NotificationSettings {
  enabled: boolean;
  radiusMeters: RadiusOption;
  filterMode: NotificationFilterMode;
  selectedCategory: Exclude<CategoryFilter, 'Semua'>;
}

export interface AppNotification {
  id: string;
  merchantId: string;
  merchantName: string;
  title: string;
  message: string;
  distanceMeters: number;
  createdAtMs: number;
  read: boolean;
}

export interface CategoryRecord {
  id: string;
  name: Exclude<CategoryFilter, 'Semua'> | string;
  description: string;
  active: boolean;
  merchantCount: number;
}

export interface BuyerAccountRecord {
  id: string;
  name: string;
  area: string;
  joinedLabel: string;
  status: 'Aktif' | 'Ditangguhkan';
  favoritesCount: number;
}

export interface AdminReportRecord {
  id: string;
  reporterName: string;
  targetName: string;
  reason: string;
  timeLabel: string;
  status: 'Baru' | 'Selesai';
}
