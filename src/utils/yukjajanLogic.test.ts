import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppLink,
  evaluateRadiusNotification,
  filterMerchants,
  filterMerchantsByRadius,
  formatDistance,
  formatFileSize,
  formatSessionTimer,
  getAdaptiveGpsInterval,
  getMerchantStatus,
  getPromoRemainingLabel,
  getSimilarOpenAlternatives,
  isPromoExpiringSoon,
  NOTIFICATION_COOLDOWN_MS,
} from './yukjajanLogic';
import type { Merchant, NotificationSettings } from '../types/yukjajan';

function makeMerchant(overrides: Partial<Merchant> = {}): Merchant {
  return {
    id: 'm1',
    name: 'Bakso Mas Budi',
    ownerName: 'Budi Santoso',
    subCategory: 'Bakso & Mie Ayam',
    category: 'Makanan',
    type: 'Keliling',
    distanceMeters: 300,
    usualHours: '10:00 – 17:00 WIB',
    phone: '081234567890',
    whatsapp: '6281234567890',
    isOpenToday: true,
    pedagangKonekActive: true,
    konekSessionStartedAt: 1000,
    movementState: 'moving',
    lastUpdatedSecondsAgo: 20,
    location: { x: 45, y: 40, landmark: 'Depan Gerbang UHB Kampus 2' },
    favoritesCount: 24,
    viewsCount: 140,
    waClicksCount: 18,
    promoClicksCount: 12,
    verificationStatus: 'Aktif',
    promo: {
      active: false,
      status: 'Nonaktif',
      packageName: null,
      headline: '',
      subtext: '',
    },
    products: [
      {
        id: 'p1',
        merchantId: 'm1',
        name: 'Bakso urat',
        category: 'Makanan',
        price: 12000,
        unit: 'porsi',
        stock: 'Tersedia',
      },
    ],
    ...overrides,
  };
}

test('getMerchantStatus returns LIVE for active keliling within 120s and LOKASI LAMA after 15m', () => {
  const live = getMerchantStatus(makeMerchant({ pedagangKonekActive: true, lastUpdatedSecondsAgo: 20 }));
  assert.equal(live.code, 'LIVE');
  assert.equal(live.label, 'LIVE');
  assert.match(live.subLabel, /20 detik lalu/);

  const stale = getMerchantStatus(
    makeMerchant({
      pedagangKonekActive: false,
      isOpenToday: true,
      lastUpdatedSecondsAgo: 1500, // 25 menit
    })
  );
  assert.equal(stale.code, 'LOKASI_LAMA');
  assert.equal(stale.label, 'LOKASI LAMA');
  assert.match(stale.subLabel, /25 menit lalu/);
});

test('getMerchantStatus distinguishes Menetap BUKA, TUTUP, and BELUM KONFIRMASI', () => {
  const open = getMerchantStatus(
    makeMerchant({ type: 'Menetap', pedagangKonekActive: false, isOpenToday: true })
  );
  assert.equal(open.code, 'BUKA');

  const closed = getMerchantStatus(
    makeMerchant({ type: 'Menetap', pedagangKonekActive: false, isOpenToday: false })
  );
  assert.equal(closed.code, 'TUTUP');

  const unconfirmed = getMerchantStatus(
    makeMerchant({ type: 'Menetap', pedagangKonekActive: false, isOpenToday: null })
  );
  assert.equal(unconfirmed.code, 'BELUM_KONFIRMASI');
});

test('evaluateRadiusNotification enforces radius, favorites filter, and 60-minute cooldown', () => {
  const merchant = makeMerchant({ distanceMeters: 300 });
  const settings: NotificationSettings = {
    enabled: true,
    radiusMeters: 300,
    filterMode: 'favorit',
    selectedCategory: 'Makanan',
  };

  // First trigger succeeds
  const first = evaluateRadiusNotification({
    merchant,
    settings,
    favoriteMerchantIds: ['m1'],
    favoriteProductIds: [],
    lastNotifiedAtMs: {},
    nowMs: 1_000_000,
  });
  assert.equal(first.allowed, true);
  assert.equal(first.title, 'Bakso Mas Budi lewat!');

  // Second trigger 10 minutes later is blocked by 60-minute cooldown
  const blocked = evaluateRadiusNotification({
    merchant,
    settings,
    favoriteMerchantIds: ['m1'],
    favoriteProductIds: [],
    lastNotifiedAtMs: { m1: 1_000_000 },
    nowMs: 1_000_000 + 10 * 60 * 1000,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, 'cooldown');
  assert.equal(blocked.cooldownRemainingMinutes, 50);

  // Trigger after 61 minutes succeeds again
  const afterCooldown = evaluateRadiusNotification({
    merchant,
    settings,
    favoriteMerchantIds: ['m1'],
    favoriteProductIds: [],
    lastNotifiedAtMs: { m1: 1_000_000 },
    nowMs: 1_000_000 + NOTIFICATION_COOLDOWN_MS + 60_000,
  });
  assert.equal(afterCooldown.allowed, true);
});

test('filterMerchants matches product names and hides suspended merchants', () => {
  const warung = makeMerchant({
    id: 'w1',
    name: 'Warung Bu Tini',
    category: 'Toko',
    type: 'Menetap',
    products: [
      {
        id: 'p_beras',
        merchantId: 'w1',
        name: 'Beras 5 kg',
        category: 'Toko',
        price: 68000,
        unit: 'kantong',
        stock: 'Tersedia',
      },
    ],
  });
  const suspended = makeMerchant({ id: 's1', name: 'Warung Uji', verificationStatus: 'Ditangguhkan' });

  const results = filterMerchants([warung, suspended], 'beras', 'Semua');
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'w1');
});

test('adaptive GPS interval, distance, timer, and WhatsApp link formatting', () => {
  assert.equal(getAdaptiveGpsInterval('moving').intervalLabel, '15–30 detik');
  assert.equal(getAdaptiveGpsInterval('stopped').intervalLabel, '60–120 detik');
  assert.equal(formatDistance(300), '300 m');
  assert.equal(formatDistance(1000), '1,0 km');
  assert.equal(formatSessionTimer(125), '02:05');

  const wa = buildWhatsAppLink(makeMerchant(), 'Bakso urat');
  assert.match(wa, /^https:\/\/wa\.me\/6281234567890\?text=/);
  assert.match(decodeURIComponent(wa), /Bakso urat/);
});

test('getSimilarOpenAlternatives recommends operational same-category merchants when target is TUTUP', () => {
  const closedRoti = makeMerchant({
    id: 'roti',
    name: 'Roti Pak Joko',
    category: 'Makanan',
    isOpenToday: false,
    pedagangKonekActive: false,
  });
  const liveBakso = makeMerchant({
    id: 'bakso',
    name: 'Bakso Mas Budi',
    category: 'Makanan',
    distanceMeters: 300,
    isOpenToday: true,
    pedagangKonekActive: true,
    lastUpdatedSecondsAgo: 20,
  });
  const openWarung = makeMerchant({
    id: 'warung',
    name: 'Warung Bu Tini',
    category: 'Toko',
    type: 'Menetap',
    distanceMeters: 250,
    isOpenToday: true,
    pedagangKonekActive: false,
  });

  const alternatives = getSimilarOpenAlternatives(closedRoti, [
    closedRoti,
    openWarung,
    liveBakso,
  ]);
  assert.equal(alternatives.length, 2);
  assert.equal(alternatives[0].id, 'bakso');
  assert.equal(alternatives[1].id, 'warung');
});

test('filterMerchantsByRadius detects empty operational merchants at tight radius and expands cleanly', () => {
  const m250 = makeMerchant({ id: 'm250', distanceMeters: 250, isOpenToday: true, pedagangKonekActive: true });
  const m600 = makeMerchant({ id: 'm600', distanceMeters: 600, isOpenToday: true, pedagangKonekActive: true });

  const tight = filterMerchantsByRadius([m250, m600], 100);
  assert.equal(tight.merchantsInRadius.length, 0);
  assert.equal(tight.operationalCount, 0);

  const medium = filterMerchantsByRadius([m250, m600], 500);
  assert.equal(medium.merchantsInRadius.length, 1);
  assert.equal(medium.operationalCount, 1);

  const wide = filterMerchantsByRadius([m250, m600], 1000);
  assert.equal(wide.merchantsInRadius.length, 2);
  assert.equal(wide.operationalCount, 2);
});

test('isPromoExpiringSoon flags active promos under 2 days remaining and formatFileSize formats bytes cleanly', () => {
  const now = 1_700_000_000_000;
  const expiringPromo = {
    active: true,
    status: 'Aktif' as const,
    packageName: '7 Hari' as const,
    headline: 'Promo',
    subtext: 'Sub',
    expiresAtMs: now + 30 * 60 * 60 * 1000, // 30 hours
  };
  assert.equal(isPromoExpiringSoon(expiringPromo, now), true);
  assert.equal(getPromoRemainingLabel(expiringPromo.expiresAtMs, now), 'Sisa 1 hari 6 jam');

  const freshPromo = {
    ...expiringPromo,
    expiresAtMs: now + 5 * 24 * 60 * 60 * 1000,
  };
  assert.equal(isPromoExpiringSoon(freshPromo, now), false);

  assert.equal(formatFileSize(850), '850 B');
  assert.equal(formatFileSize(65536), '64 KB');
  assert.equal(formatFileSize(1_572_864), '1,5 MB');
});

