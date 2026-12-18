import { useState } from 'react';
import {
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Radio,
  Store,
  UserCheck,
} from 'lucide-react';
import type { BuyerRadiusFilter, Merchant } from '../../types/yukjajan';
import {
  filterMerchantsByRadius,
  formatDistance,
  getMerchantStatus,
} from '../../utils/yukjajanLogic';
import { StatusBadge } from '../StatusBadge';

interface BuyerMapViewProps {
  merchants: Merchant[];
  initialSelectedMerchantId?: string | null;
  selectedRadius: BuyerRadiusFilter;
  onSelectRadius: (radius: BuyerRadiusFilter) => void;
  onOpenMerchantDetail: (merchantId: string) => void;
}

const MAP_RADIUS_OPTIONS: Array<{ label: string; value: BuyerRadiusFilter }> = [
  { label: 'Semua', value: null },
  { label: '100 m', value: 100 },
  { label: '300 m', value: 300 },
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
];

export function BuyerMapView({
  merchants,
  initialSelectedMerchantId,
  selectedRadius,
  onSelectRadius,
  onOpenMerchantDetail,
}: BuyerMapViewProps) {
  const { merchantsInRadius: visibleMerchants, operationalCount } =
    filterMerchantsByRadius(merchants, selectedRadius);

  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedMerchantId ||
      visibleMerchants.find((m) => m.id === 'bakso-mas-budi')?.id ||
      visibleMerchants[0]?.id ||
      ''
  );

  const selectedMerchant =
    visibleMerchants.find((m) => m.id === selectedId) ?? visibleMerchants[0];
  const isMapRadiusEmpty =
    selectedRadius !== null &&
    (visibleMerchants.length === 0 || operationalCount === 0);

  return (
    <div className="space-y-2.5 pb-4">
      <div>
        <h2 className="text-base font-extrabold text-[#0F172A]">
          Peta Sekitar Kampus 2 UHB
        </h2>
        <p className="text-[11px] text-slate-600">
          Posisi terbaru pedagang di Kembaran & Dukuhwaluh, Purwokerto.
        </p>
      </div>

      {/* Radius Jangkauan Filter */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter radius peta pedagang"
      >
        {MAP_RADIUS_OPTIONS.map((opt) => {
          const active = selectedRadius === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => onSelectRadius(opt.value)}
              aria-pressed={active}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-700">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] shrink-0" />
          <span>Menetap Buka</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0" />
          <span>Menetap Tutup</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] shrink-0" />
          <span>Keliling LIVE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#64748B] shrink-0" />
          <span>Lokasi Lama</span>
        </div>
      </div>

      {/* Interactive Map Canvas of Kampus 2 UHB Purwokerto */}
      <div
        className="relative w-full h-[255px] rounded-2xl border border-slate-300 overflow-hidden bg-[#EFECE4]"
        data-testid="uhb-purwokerto-map"
      >
        {/* Streets & Landmarks SVG */}
        <svg
          viewBox="0 0 400 330"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Neighborhood blocks */}
          <rect x="0" y="0" width="400" height="330" fill="#EFECE4" />
          <rect x="20" y="20" width="110" height="80" rx="10" fill="#E3DEC9" />
          <rect x="155" y="20" width="115" height="90" rx="10" fill="#DCE8D5" />
          <rect x="295" y="25" width="85" height="85" rx="10" fill="#E3DEC9" />
          <rect x="25" y="135" width="95" height="90" rx="10" fill="#E3DEC9" />
          <rect x="285" y="140" width="95" height="95" rx="10" fill="#E3DEC9" />
          <rect x="140" y="245" width="130" height="65" rx="10" fill="#DCE8D5" />

          {/* Main roads: Jl. Raden Patah & Jl. Raya Dukuhwaluh */}
          <path
            d="M 0 118 Q 180 124 400 110"
            stroke="#FFFFFF"
            strokeWidth="14"
            fill="none"
          />
          <path
            d="M 0 118 Q 180 124 400 110"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="4 4"
            fill="none"
          />
          <path
            d="M 142 0 L 136 330"
            stroke="#FFFFFF"
            strokeWidth="12"
            fill="none"
          />
          <path
            d="M 278 0 L 270 330"
            stroke="#FFFFFF"
            strokeWidth="10"
            fill="none"
          />
          <path
            d="M 0 236 L 400 242"
            stroke="#FFFFFF"
            strokeWidth="9"
            fill="none"
          />
        </svg>

        {/* Static Map Labels */}
        <div className="absolute top-3 left-[40%] bg-emerald-800/90 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold pointer-events-none shadow-xs">
          Kampus 2 UHB Purwokerto
        </div>
        <div className="absolute top-[108px] left-3 text-[10px] font-bold text-slate-600 pointer-events-none">
          Jl. Raden Patah
        </div>
        <div className="absolute bottom-3 left-4 text-[10px] font-bold text-slate-600 pointer-events-none">
          Kembaran
        </div>
        <div className="absolute bottom-3 right-4 text-[10px] font-bold text-slate-600 pointer-events-none">
          Dukuhwaluh
        </div>

        {/* Buyer Position ("Lokasimu") */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center"
          style={{ left: '48%', top: '52%' }}
        >
          <span className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md" />
          <span className="mt-0.5 px-1.5 py-0.5 rounded bg-blue-700 text-white text-[9px] font-bold whitespace-nowrap">
            Lokasimu
          </span>
        </div>

        {/* Merchant Markers — ONLY latest position, NO travel trails */}
        {visibleMerchants.map((merchant) => {
          const status = getMerchantStatus(merchant);
          const isSelected = selectedMerchant?.id === merchant.id;

          let markerBg = 'bg-[#64748B] border-white';
          if (merchant.type === 'Menetap') {
            markerBg =
              status.code === 'BUKA'
                ? 'bg-[#16A34A] border-white'
                : status.code === 'TUTUP'
                  ? 'bg-[#DC2626] border-white'
                  : 'bg-[#B45309] border-white';
          } else {
            markerBg =
              status.code === 'LIVE'
                ? 'bg-[#EA580C] border-white'
                : status.code === 'LOKASI_MULAI_LAMA'
                  ? 'bg-[#D97706] border-white'
                  : status.code === 'TUTUP'
                    ? 'bg-[#DC2626] border-white'
                    : 'bg-[#64748B] border-white';
          }

          const Icon =
            merchant.type === 'Menetap'
              ? Store
              : status.code === 'LIVE'
                ? Radio
                : status.code === 'LOKASI_LAMA' || status.code === 'LOKASI_MULAI_LAMA'
                  ? Clock
                  : Navigation;

          return (
            <button
              key={merchant.id}
              type="button"
              onClick={() => setSelectedId(merchant.id)}
              aria-label={`Pilih ${merchant.name} (${status.label})`}
              aria-pressed={isSelected}
              style={{
                left: `${merchant.location.x}%`,
                top: `${merchant.location.y}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-transform ${
                isSelected ? 'scale-115 z-30' : 'hover:scale-105'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-full border-2 shadow-md flex items-center justify-center text-white ${markerBg} ${
                  isSelected ? 'ring-3 ring-slate-900' : ''
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span
                className={`mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow-xs ${
                  isSelected
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white/95 text-[#0F172A] border border-slate-300'
                }`}
              >
                {merchant.name.split(' ').slice(0, 2).join(' ')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty State when no operational merchants within chosen radius OR Bottom Summary Card */}
      {isMapRadiusEmpty ? (
        <div
          data-testid="buyer-map-empty-state"
          className="bg-white border border-orange-200 rounded-2xl p-4 text-center space-y-2.5"
        >
          <div className="flex items-center justify-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
            <Compass className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <span>
              Belum ada pedagang buka di radius{' '}
              {selectedRadius !== null ? formatDistance(selectedRadius) : ''}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Perluas radius peta untuk melihat pedagang terdekat yang sedang aktif berjualan.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectRadius(500)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold"
            >
              Perluas ke 500 m
            </button>
            <button
              type="button"
              onClick={() => onSelectRadius(1000)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold"
            >
              Perluas ke 1 km
            </button>
          </div>
        </div>
      ) : (
        selectedMerchant && (
          <div
            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
            data-testid="map-selected-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                  <span className="truncate">{selectedMerchant.location.landmark}</span>
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A] truncate">
                  {selectedMerchant.name}
                </h3>
                <p className="text-xs font-medium text-slate-600">
                  {selectedMerchant.type} ·{' '}
                  <span className="font-mono tabular-nums font-bold text-[#0F172A]">
                    {formatDistance(selectedMerchant.distanceMeters)}
                  </span>{' '}
                  {getMerchantStatus(selectedMerchant).code === 'LOKASI_LAMA'
                    ? '(perkiraan titik terakhir)'
                    : 'dari posisimu'}
                </p>
              </div>
              <StatusBadge merchant={selectedMerchant} compact />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 min-w-0">
                <UserCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span className="truncate">{getMerchantStatus(selectedMerchant).subLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenMerchantDetail(selectedMerchant.id)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Lihat detail</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
