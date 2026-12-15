import { MapPin, Navigation, Radio } from 'lucide-react';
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
    </div>
  );
}
