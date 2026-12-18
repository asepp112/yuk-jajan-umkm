import type {
  BuyerRadiusFilter,
  CategoryFilter,
  ComputedStatusCode,
  Merchant,
  MerchantPromo,
  MovementState,
  NotificationSettings,
} from '../types/yukjajan';

export const NOTIFICATION_COOLDOWN_MS = 60 * 60 * 1000; // 60 menit
export const PROMO_EXPIRING_SOON_MS = 2 * 24 * 60 * 60 * 1000; // 2 hari

export interface StatusDisplay {
  code: ComputedStatusCode;
  label: string;
  subLabel: string;
  tone: 'green' | 'orange' | 'red' | 'amber' | 'gray';
  isOperational: boolean;
}

export function formatRelativeTimeIndonesia(secondsAgo: number): string {
  const safeSeconds = Math.max(0, Math.floor(secondsAgo));
  if (safeSeconds < 60) {
    return `${safeSeconds} detik lalu`;
  }
  const minutes = Math.floor(safeSeconds / 60);
  if (minutes < 60) {
    return `${minutes} menit lalu`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours} jam lalu`;
}

export function getMerchantStatus(merchant: Merchant): StatusDisplay {
  if (merchant.type === 'Menetap') {
    if (merchant.isOpenToday === true) {
      return {
        code: 'BUKA',
        label: 'BUKA',
        subLabel: `Diperbarui ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
        tone: 'green',
        isOperational: true,
      };
    }
    if (merchant.isOpenToday === false) {
      return {
        code: 'TUTUP',
        label: 'TUTUP',
        subLabel: `Tutup hari ini · ${merchant.usualHours}`,
        tone: 'red',
        isOperational: false,
      };
    }
    return {
      code: 'BELUM_KONFIRMASI',
      label: 'BELUM KONFIRMASI',
      subLabel: `Jam biasa ${merchant.usualHours}`,
      tone: 'amber',
      isOperational: false,
    };
  }

  // Pedagang Keliling
  if (merchant.pedagangKonekActive) {
    if (merchant.lastUpdatedSecondsAgo <= 120) {
      return {
        code: 'LIVE',
        label: 'LIVE',
        subLabel: `diperbarui ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
        tone: 'orange',
        isOperational: true,
      };
    }
    if (merchant.lastUpdatedSecondsAgo <= 900) {
      return {
        code: 'LOKASI_MULAI_LAMA',
        label: 'LOKASI MULAI LAMA',
        subLabel: `diperbarui ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
        tone: 'amber',
        isOperational: true,
      };
    }
    return {
      code: 'LOKASI_LAMA',
      label: 'LOKASI LAMA',
      subLabel: `terakhir terlihat ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
      tone: 'gray',
      isOperational: true,
    };
  }

  if (merchant.isOpenToday === true) {
    if (merchant.lastUpdatedSecondsAgo > 900) {
      return {
        code: 'LOKASI_LAMA',
        label: 'LOKASI LAMA',
        subLabel: `terakhir terlihat ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
        tone: 'gray',
        isOperational: true,
      };
    }
    if (merchant.lastUpdatedSecondsAgo > 120) {
      return {
        code: 'LOKASI_MULAI_LAMA',
        label: 'LOKASI MULAI LAMA',
        subLabel: `diperbarui ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
        tone: 'amber',
        isOperational: true,
      };
    }
    return {
      code: 'BUKA',
      label: 'BUKA',
      subLabel: `diperbarui ${formatRelativeTimeIndonesia(merchant.lastUpdatedSecondsAgo)}`,
      tone: 'green',
      isOperational: true,
    };
  }

  if (merchant.isOpenToday === false) {
    return {
      code: 'TUTUP',
      label: 'TUTUP',
      subLabel: 'Sedang tidak keliling',
      tone: 'red',
      isOperational: false,
    };
  }

  return {
    code: 'BELUM_KONFIRMASI',
    label: 'BELUM KONFIRMASI',
    subLabel: 'Belum aktifkan Pedagang Konek',
    tone: 'amber',
    isOperational: false,
  };
}

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    const km = (meters / 1000).toFixed(1).replace('.', ',');
    return `${km} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatSessionTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function getAdaptiveGpsInterval(movementState: MovementState): {
  intervalLabel: string;
  statusText: string;
} {
  if (movementState === 'moving') {
    return {
      intervalLabel: '15–30 detik',
      statusText: 'Sedang bergerak · Lokasi diperbarui cepat',
    };
  }
  return {
    intervalLabel: '60–120 detik',
    statusText: 'Sedang berhenti · Hemat baterai aktif',
  };
}

export function buildWhatsAppLink(merchant: Merchant, productName?: string): string {
  const cleanPhone = merchant.whatsapp.replace(/[^0-9]/g, '');
  const itemPart = productName
    ? ` apakah "${productName}" masih tersedia?`
    : ' apakah jualannya masih buka dan stoknya tersedia?';
  const text = `Halo ${merchant.name}, saya lihat di YukJajan,${itemPart}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function filterMerchants(
  merchants: Merchant[],
  query: string,
  category: CategoryFilter
): Merchant[] {
  const q = query.trim().toLowerCase();
  return merchants
    .filter((m) => m.verificationStatus !== 'Ditangguhkan')
    .filter((m) => {
      if (category !== 'Semua') {
        const matchesCat =
          m.category === category ||
          m.products.some((p) => p.category === category);
        if (!matchesCat) return false;
      }
      if (!q) return true;
      const haystacks = [
        m.name,
        m.subCategory,
        m.category,
        m.location.landmark,
        ...m.products.map((p) => p.name),
      ];
      return haystacks.some((h) => h.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      // Operational merchants first, then by distance
      const aOp = getMerchantStatus(a).isOperational ? 0 : 1;
      const bOp = getMerchantStatus(b).isOperational ? 0 : 1;
      if (aOp !== bOp) return aOp - bOp;
      return a.distanceMeters - b.distanceMeters;
    });
}

export interface NotificationTriggerResult {
  allowed: boolean;
  reason?: 'disabled' | 'not_operational' | 'out_of_radius' | 'filter_mismatch' | 'cooldown';
  cooldownRemainingMinutes?: number;
  title?: string;
  message?: string;
}

export function evaluateRadiusNotification(params: {
  merchant: Merchant;
  settings: NotificationSettings;
  favoriteMerchantIds: string[];
  favoriteProductIds: string[];
  lastNotifiedAtMs: Record<string, number>;
  nowMs: number;
}): NotificationTriggerResult {
  const {
    merchant,
    settings,
    favoriteMerchantIds,
    favoriteProductIds,
    lastNotifiedAtMs,
    nowMs,
  } = params;

  if (!settings.enabled) {
    return { allowed: false, reason: 'disabled' };
  }

  const status = getMerchantStatus(merchant);
  if (!status.isOperational) {
    return { allowed: false, reason: 'not_operational' };
  }

  if (merchant.distanceMeters > settings.radiusMeters) {
    return { allowed: false, reason: 'out_of_radius' };
  }

  const isFavMerchant = favoriteMerchantIds.includes(merchant.id);
  const hasFavProduct = merchant.products.some((p) =>
    favoriteProductIds.includes(p.id)
  );

  if (settings.filterMode === 'favorit' && !isFavMerchant && !hasFavProduct) {
    return { allowed: false, reason: 'filter_mismatch' };
  }

  if (
    settings.filterMode === 'kategori' &&
    merchant.category !== settings.selectedCategory
  ) {
    return { allowed: false, reason: 'filter_mismatch' };
  }

  const prevMs = lastNotifiedAtMs[merchant.id];
  if (typeof prevMs === 'number') {
    const elapsed = nowMs - prevMs;
    if (elapsed < NOTIFICATION_COOLDOWN_MS) {
      const remainingMinutes = Math.ceil(
        (NOTIFICATION_COOLDOWN_MS - elapsed) / 60000
      );
      return {
        allowed: false,
        reason: 'cooldown',
        cooldownRemainingMinutes: remainingMinutes,
      };
    }
  }

  const distanceText = formatDistance(merchant.distanceMeters);
  if (merchant.type === 'Keliling') {
    return {
      allowed: true,
      title: `${merchant.name} lewat!`,
      message: `${
        isFavMerchant ? 'Pedagang favoritmu' : 'Pedagang keliling'
      } ada ${distanceText} dari kamu.`,
    };
  }

  return {
    allowed: true,
    title: `${merchant.name} sedang buka`,
    message: `Hanya ${distanceText} dari lokasimu. Cek stok produknya sekarang.`,
  };
}

export function getSimilarOpenAlternatives(
  targetMerchant: Merchant,
  allMerchants: Merchant[],
  limit = 2
): Merchant[] {
  return allMerchants
    .filter((m) => {
      if (m.id === targetMerchant.id) return false;
      if (m.verificationStatus === 'Ditangguhkan') return false;
      const st = getMerchantStatus(m);
      return st.code === 'BUKA' || st.code === 'LIVE';
    })
    .sort((a, b) => {
      const aSameCat = a.category === targetMerchant.category ? 0 : 1;
      const bSameCat = b.category === targetMerchant.category ? 0 : 1;
      if (aSameCat !== bSameCat) return aSameCat - bSameCat;
      return a.distanceMeters - b.distanceMeters;
    })
    .slice(0, limit);
}

export function filterMerchantsByRadius(
  merchants: Merchant[],
  radiusMeters: BuyerRadiusFilter
): {
  merchantsInRadius: Merchant[];
  operationalCount: number;
} {
  const activeMerchants = merchants.filter(
    (m) => m.verificationStatus !== 'Ditangguhkan'
  );
  const inRadius =
    radiusMeters === null
      ? activeMerchants
      : activeMerchants.filter((m) => m.distanceMeters <= radiusMeters);

  const operationalCount = inRadius.filter(
    (m) => getMerchantStatus(m).isOperational
  ).length;

  return {
    merchantsInRadius: inRadius,
    operationalCount,
  };
}

export function isPromoExpiringSoon(
  promo: MerchantPromo,
  nowMs: number = Date.now()
): boolean {
  if (!promo.active || promo.status !== 'Aktif' || !promo.expiresAtMs) {
    return false;
  }
  const remaining = promo.expiresAtMs - nowMs;
  return remaining > 0 && remaining < PROMO_EXPIRING_SOON_MS;
}

export function getPromoRemainingLabel(
  expiresAtMs: number | undefined,
  nowMs: number = Date.now()
): string {
  if (!expiresAtMs) return 'Aktif';
  const remaining = expiresAtMs - nowMs;
  if (remaining <= 0) return 'Masa promo berakhir';
  const totalHours = Math.max(1, Math.floor(remaining / (60 * 60 * 1000)));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) {
    return hours > 0
      ? `Sisa ${days} hari ${hours} jam`
      : `Sisa ${days} hari`;
  }
  return `Sisa ${hours} jam`;
}

export function formatFileSize(bytes: number): string {
  const safe = Math.max(0, Math.round(bytes));
  if (safe < 1024) {
    return `${safe} B`;
  }
  if (safe < 1024 * 1024) {
    return `${Math.max(1, Math.round(safe / 1024))} KB`;
  }
  return `${(safe / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}


