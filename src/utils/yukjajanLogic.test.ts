import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppLink,
  evaluateRadiusNotification,
  filterMerchants,
  formatDistance,
  formatSessionTimer,
  getAdaptiveGpsInterval,
  getMerchantStatus,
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
    promoClicksCount: 12,
    verificationStatus: 'Aktif',
    promo: {
      active: false,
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
