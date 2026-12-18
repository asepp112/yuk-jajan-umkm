import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Eye,
  Heart,
  Megaphone,
  MessageCircle,
  Navigation,
  Package,
  Power,
  Radio,
  Square,
  WifiOff,
} from 'lucide-react';
import type { Merchant, MovementState } from '../../types/yukjajan';
import {
  formatRupiah,
  formatSessionTimer,
  getAdaptiveGpsInterval,
  getMerchantStatus,
} from '../../utils/yukjajanLogic';
import { StatusBadge, VisualThumbnail } from '../StatusBadge';

interface MerchantDashboardViewProps {
  merchant: Merchant;
  onToggleOpenToday: (merchantId: string) => void;
  onStartKonek: (merchantId: string) => void;
  onStopKonek: (merchantId: string) => void;
  onChangeMovementState: (merchantId: string, state: MovementState) => void;
  onRefreshLocationPing: (merchantId: string) => void;
  onSimulateSignalDrop: (merchantId: string) => void;
  onToggleProductStock: (merchantId: string, productId: string) => void;
  onGoToPromo: () => void;
}

export function MerchantDashboardView({
  merchant,
  onToggleOpenToday,
  onStartKonek,
  onStopKonek,
  onChangeMovementState,
  onRefreshLocationPing,
  onSimulateSignalDrop,
  onToggleProductStock,
  onGoToPromo,
}: MerchantDashboardViewProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!merchant.pedagangKonekActive) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [merchant.pedagangKonekActive]);

  const status = getMerchantStatus(merchant);
  const isOpen = merchant.isOpenToday === true;
  const isSignalStale =
    merchant.type === 'Keliling' &&
    (status.code === 'LOKASI_LAMA' || status.code === 'LOKASI_MULAI_LAMA');
  const sessionSeconds =
    merchant.pedagangKonekActive && merchant.konekSessionStartedAt
      ? Math.max(0, Math.floor((nowMs - merchant.konekSessionStartedAt) / 1000))
      : 0;
  const gpsInfo = getAdaptiveGpsInterval(merchant.movementState);

  return (
    <div className="space-y-3 pb-5">
      {/* Banner Peringatan Sinyal GPS Terputus / LOKASI LAMA */}
      {isSignalStale && (
        <div
          role="alert"
          data-testid="gps-signal-lost-banner"
          className="bg-red-50 border-2 border-[#DC2626] rounded-2xl p-3.5 space-y-2.5"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold text-[#DC2626] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Sinyal GPS Terputus — Status: {status.label}</span>
              </p>
              <p className="text-xs text-red-950 leading-relaxed">
                Posisi gerobakmu sedang tidak terbarui di layar pembeli ({status.subLabel}). Aktifkan kembali sinyal GPS agar status kembali <strong>LIVE</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              merchant.pedagangKonekActive
                ? onRefreshLocationPing(merchant.id)
                : onStartKonek(merchant.id)
            }
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>Pulihkan GPS & Perbarui Lokasi</span>
          </button>
        </div>
      )}

      {/* Greeting & Status Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold text-[#EA580C] block">
              Halo, {merchant.name}!
            </span>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              Status Tampilan di Pembeli
            </h2>
          </div>
          <StatusBadge merchant={merchant} compact />
        </div>
        <p className="text-xs text-slate-600">{status.subLabel}</p>
      </div>

      {/* Sakelar Besar: Jualan Hari Ini */}
      <section className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Jualan hari ini
            </h3>
            <p className="text-xs text-slate-600">
              {isOpen
                ? 'Pembeli dapat melihat daganganmu sedang buka.'
                : 'Lapak ditandai tutup atau belum buka hari ini.'}
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 ${
              isOpen
                ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                : 'bg-red-50 text-[#DC2626] border border-red-200'
            }`}
          >
            {isOpen ? 'AKTIF' : 'NONAKTIF'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleOpenToday(merchant.id)}
          aria-pressed={isOpen}
          data-testid="toggle-jualan-hari-ini"
          className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition-colors ${
            isOpen
              ? 'bg-[#DC2626] hover:bg-red-700 text-white'
              : 'bg-[#16A34A] hover:bg-green-700 text-white'
          }`}
        >
          <Power className="w-5 h-5" aria-hidden="true" />
          <span>{isOpen ? 'Tutup Jualan Hari Ini' : 'Aktifkan Jualan Hari Ini'}</span>
        </button>
      </section>

      {/* Pedagang Konek (Khusus Pedagang Keliling) */}
      {merchant.type === 'Keliling' ? (
        <section
          className={`rounded-2xl p-4 border space-y-3 ${
            merchant.pedagangKonekActive
              ? 'bg-orange-50 border-orange-300'
              : 'bg-white border-slate-200'
          }`}
          aria-labelledby="pedagang-konek-heading"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <h3
                id="pedagang-konek-heading"
                className="text-base font-extrabold text-[#0F172A] flex items-center gap-1.5"
              >
                <Radio className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                <span>Pedagang Konek</span>
              </h3>
              <p className="text-xs text-slate-600">
                Bagikan posisi gerobakmu secara langsung ke pembeli sekitar.
              </p>
            </div>
            {merchant.pedagangKonekActive && (
              <span className="px-2 py-1 rounded-lg bg-[#EA580C] text-white text-xs font-mono tabular-nums font-bold">
                {formatSessionTimer(sessionSeconds)}
              </span>
            )}
          </div>

          {merchant.pedagangKonekActive ? (
            <>
              <div className="bg-white border border-orange-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Interval GPS Adaptif:
                  </span>
                  <span className="font-mono tabular-nums font-extrabold text-[#EA580C]">
                    {gpsInfo.intervalLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">{gpsInfo.statusText}</p>

                {/* Movement State Toggle */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onChangeMovementState(merchant.id, 'moving')}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      merchant.movementState === 'moving'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    Sedang Bergerak
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMovementState(merchant.id, 'stopped')}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      merchant.movementState === 'stopped'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    Sedang Berhenti
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => onRefreshLocationPing(merchant.id)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white border border-orange-300 text-[#EA580C] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-orange-100/50"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  <span>Perbarui Titik Lokasi Sekarang</span>
                </button>

                {!isSignalStale && (
                  <button
                    type="button"
                    onClick={() => onSimulateSignalDrop(merchant.id)}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50"
                  >
                    <WifiOff className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>Simulasikan Sinyal Terputus (LOKASI LAMA)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onStopKonek(merchant.id)}
                  data-testid="stop-pedagang-konek"
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
                >
                  <Square className="w-4 h-4 fill-white" aria-hidden="true" />
                  <span>Berhenti berbagi lokasi</span>
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onStartKonek(merchant.id)}
              data-testid="start-pedagang-konek"
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
            >
              <Radio className="w-4 h-4" aria-hidden="true" />
              <span>Mulai berbagi lokasi</span>
            </button>
          )}
        </section>
      ) : (
        <section className="bg-slate-100 border border-slate-200 rounded-2xl p-4 space-y-1">
          <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
            <span>Lokasi Warung Menetap</span>
          </h3>
          <p className="text-xs text-slate-600">
            Titik lokasi warungmu tetap di{' '}
            <strong className="text-[#0F172A]">{merchant.location.landmark}</strong>.
            Cukup nyalakan "Jualan hari ini" saat membuka warung.
          </p>
        </section>
      )}

      {/* Statistik Ringkas */}
      <section className="space-y-2" aria-label="Statistik ringkas pedagang">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0F172A]">Statistik Minggu Ini</h3>
          <button
            type="button"
            onClick={onGoToPromo}
            className="text-xs font-bold text-[#EA580C] inline-flex items-center gap-1 hover:underline"
          >
            <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{merchant.promo.active ? 'Promo Aktif' : 'Pasang Promo'}</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white border border-slate-200 rounded-2xl p-3">
            <div className="flex items-center gap-1 text-slate-600 text-[11px] font-semibold">
              <Heart className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              <span>Favorit</span>
            </div>
            <p className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums mt-1">
              {merchant.favoritesCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3">
            <div className="flex items-center gap-1 text-slate-600 text-[11px] font-semibold">
              <Eye className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              <span>Dilihat</span>
            </div>
            <p className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums mt-1">
              {merchant.viewsCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3">
            <div className="flex items-center gap-1 text-slate-600 text-[11px] font-semibold">
              <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              <span>Klik WA</span>
            </div>
            <p
              className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums mt-1"
              data-testid="merchant-wa-clicks"
            >
              {merchant.waClicksCount}
            </p>
          </div>
        </div>
      </section>

      {/* Stok Produk Cepat */}
      <section
        className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5"
        aria-label="Ubah stok produk cepat"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <Package className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <span>Stok Produk Cepat</span>
          </h3>
          <span className="text-[11px] font-medium text-slate-500">
            Ketuk 1x untuk ubah
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {merchant.products.map((product) => {
            const isAvailable = product.stock === 'Tersedia';
            return (
              <div
                key={product.id}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <VisualThumbnail
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    className="w-11 h-11 rounded-xl border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {formatRupiah(product.price)} / {product.unit}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleProductStock(merchant.id, product.id)}
                  aria-pressed={isAvailable}
                  data-testid={`quick-stock-${product.id}`}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors ${
                    isAvailable
                      ? 'bg-emerald-50 border-emerald-300 text-[#16A34A] hover:bg-emerald-100'
                      : 'bg-red-50 border-red-200 text-[#DC2626] hover:bg-red-100'
                  }`}
                >
                  {isAvailable ? 'Tersedia' : 'Habis'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

