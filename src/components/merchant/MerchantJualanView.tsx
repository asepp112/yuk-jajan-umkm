import { Clock, MapPin, Navigation, Radio } from 'lucide-react';
import type { MapCoordinate, Merchant } from '../../types/yukjajan';
import { formatDistance } from '../../utils/yukjajanLogic';
import { StatusBadge } from '../StatusBadge';

interface MerchantJualanViewProps {
  merchant: Merchant;
  onUpdateMerchantLocation: (
    merchantId: string,
    location: MapCoordinate,
    distanceMeters: number
  ) => void;
  onPreviewInBuyerMode: (merchantId: string) => void;
}

const PURWOKERTO_SPOTS: Array<{
  label: string;
  x: number;
  y: number;
  distanceMeters: number;
}> = [
  { label: 'Gerbang Utama UHB Kampus 2', x: 54, y: 44, distanceMeters: 220 },
  { label: 'Gang Kosan Dukuhwaluh Utara', x: 40, y: 58, distanceMeters: 160 },
  { label: 'Pertigaan Jl. Raya Dukuhwaluh', x: 70, y: 34, distanceMeters: 450 },
  { label: 'Depan Taman Kota Kembaran', x: 75, y: 66, distanceMeters: 620 },
];

export function MerchantJualanView({
  merchant,
  onUpdateMerchantLocation,
  onPreviewInBuyerMode,
}: MerchantJualanViewProps) {
  const history = merchant.konekHistory ?? [];

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h2 className="text-lg font-extrabold text-[#0F172A]">Posisi & Jualan Live</h2>
        <p className="text-xs text-slate-600">
          Lihat bagaimana posisimu tampil bagi pembeli di sekitar UHB Purwokerto.
        </p>
      </div>

      {/* Buyer Card Preview */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-600">
            Pratinjau di Aplikasi Pembeli
          </span>
          <StatusBadge merchant={merchant} compact />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-[#0F172A]">{merchant.name}</h3>
          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>
              {merchant.location.landmark} (
              <span className="font-mono tabular-nums font-bold text-[#0F172A]">
                {formatDistance(merchant.distanceMeters)}
              </span>
              )
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onPreviewInBuyerMode(merchant.id)}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-orange-300 bg-orange-50 text-[#EA580C] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-orange-100/70"
        >
          <Navigation className="w-4 h-4" aria-hidden="true" />
          <span>Lihat Langsung di Mode Pembeli</span>
        </button>
      </section>

      {/* Simulasi Pindah Titik Keliling */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          <span>
            {merchant.type === 'Keliling'
              ? 'Simulasi Pindah Lokasi Keliling'
              : 'Titik Lokasi Warung'}
          </span>
        </h3>
        <p className="text-xs text-slate-600">
          {merchant.type === 'Keliling'
            ? 'Pilih titik rute di sekitar UHB Purwokerto untuk memperbarui lokasi terbaru di Peta Pembeli:'
            : 'Sesuaikan patokan lokasi warung agar pembeli mudah menemukan:'}
        </p>

        <div className="space-y-2">
          {PURWOKERTO_SPOTS.map((spot) => {
            const isCurrent = merchant.location.landmark === spot.label;
            return (
              <button
                key={spot.label}
                type="button"
                onClick={() =>
                  onUpdateMerchantLocation(
                    merchant.id,
                    { x: spot.x, y: spot.y, landmark: spot.label },
                    spot.distanceMeters
                  )
                }
                className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                  isCurrent
                    ? 'bg-orange-50 border-[#EA580C] text-[#0F172A]'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="text-xs font-bold truncate">{spot.label}</span>
                <span className="text-xs font-mono tabular-nums font-bold text-[#EA580C] shrink-0">
                  {formatDistance(spot.distanceMeters)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Riwayat Sesi Pedagang Konek */}
      <section
        className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5"
        aria-label="Riwayat sesi Pedagang Konek"
      >
        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          <span>Riwayat Sesi Pedagang Konek</span>
        </h3>
        <p className="text-[11px] text-slate-500">
          Catatan sesi hanya tampil untuk akun pedagang sendiri (tidak dibagikan sebagai jejak ke pembeli).
        </p>

        {history.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.id}
                className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A]">
                    {item.dateLabel}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {item.areaLabel}
                  </p>
                </div>
                <span className="text-[11px] font-mono tabular-nums font-bold text-[#16A34A] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg shrink-0">
                  {item.durationLabel}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
            {merchant.type === 'Keliling'
              ? 'Belum ada riwayat sesi Pedagang Konek sebelumnya.'
              : 'Pedagang menetap tidak memerlukan sesi GPS Pedagang Konek.'}
          </p>
        )}
      </section>
    </div>
  );
}

