import { Compass, Heart, MapPin, Search, Sparkles } from 'lucide-react';
import type {
  BuyerRadiusFilter,
  CategoryFilter,
  CategoryRecord,
  Merchant,
} from '../../types/yukjajan';
import {
  filterMerchants,
  filterMerchantsByRadius,
  formatDistance,
  formatRupiah,
  getMerchantStatus,
} from '../../utils/yukjajanLogic';
import { StatusBadge, VisualThumbnail } from '../StatusBadge';

interface BuyerHomeViewProps {
  merchants: Merchant[];
  categories: CategoryRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  selectedRadius: BuyerRadiusFilter;
  onSelectRadius: (radius: BuyerRadiusFilter) => void;
  favoriteMerchantIds: string[];
  onToggleFavoriteMerchant: (merchantId: string) => void;
  onOpenMerchantDetail: (merchantId: string) => void;
}

const RADIUS_CHIPS: Array<{ label: string; value: BuyerRadiusFilter }> = [
  { label: 'Semua', value: null },
  { label: '100 m', value: 100 },
  { label: '300 m', value: 300 },
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
];

export function BuyerHomeView({
  merchants,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedRadius,
  onSelectRadius,
  favoriteMerchantIds,
  onToggleFavoriteMerchant,
  onOpenMerchantDetail,
}: BuyerHomeViewProps) {
  const activeCategories: CategoryFilter[] = [
    'Semua',
    ...categories.filter((c) => c.active).map((c) => c.name as CategoryFilter),
  ];

  const filteredByQuery = filterMerchants(merchants, searchQuery, selectedCategory);
  const { merchantsInRadius: filtered, operationalCount } = filterMerchantsByRadius(
    filteredByQuery,
    selectedRadius
  );
  const isRadiusEmpty =
    selectedRadius !== null &&
    (filtered.length === 0 || (searchQuery.trim() === '' && operationalCount === 0));

  const promoMerchant = merchants.find(
    (m) =>
      m.promo.active &&
      m.promo.status === 'Aktif' &&
      m.verificationStatus !== 'Ditangguhkan'
  );

  return (
    <div className="space-y-5 pb-6">
      {/* Location & Search */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold text-slate-700 truncate">
              Sekitar Kampus 2 UHB, Purwokerto
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
            {filtered.length} pedagang
          </span>
        </div>

        <div className="relative">
          <label htmlFor="buyer-search-input" className="sr-only">
            Cari produk, pedagang, atau kategori
          </label>
          <Search
            className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="buyer-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari bakso, beras, sayur, warung..."
            className="w-full min-h-[46px] pl-11 pr-4 py-2.5 bg-white border border-slate-300 rounded-2xl text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-[#EA580C]"
          />
        </div>

        {/* Category Filter Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
          role="group"
          aria-label="Filter kategori produk"
        >
          {activeCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'bg-[#EA580C] text-white border-[#EA580C] shadow-xs'
                    : 'bg-white text-[#0F172A] border-slate-300 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Radius Jangkauan Filter */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter radius jarak pedagang"
        >
          <span className="text-[11px] font-bold text-slate-600 shrink-0 pr-0.5">
            Radius:
          </span>
          {RADIUS_CHIPS.map((chip) => {
            const active = selectedRadius === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => onSelectRadius(chip.value)}
                aria-pressed={active}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Promo Minggu Ini Banner */}
      {promoMerchant && (
        <section aria-label="Promo minggu ini">
          <button
            type="button"
            onClick={() => onOpenMerchantDetail(promoMerchant.id)}
            className="w-full text-left relative rounded-2xl overflow-hidden border border-orange-200 bg-slate-900 group focus-visible:outline-2 focus-visible:outline-[#EA580C]"
          >
            <div className="relative h-36 w-full">
              {promoMerchant.imageUrl ? (
                <img
                  src={promoMerchant.imageUrl}
                  alt={promoMerchant.promo.headline}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-orange-600 to-amber-700" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Promo Minggu Ini · {formatDistance(promoMerchant.distanceMeters)}</span>
                </div>
                <h2 className="text-base font-bold leading-snug text-white">
                  {promoMerchant.promo.headline}
                </h2>
                <p className="text-xs text-slate-100 line-clamp-1">
                  {promoMerchant.promo.subtext}
                </p>
              </div>
            </div>
          </button>
        </section>
      )}

      {/* Buka di dekatmu */}
      <section className="space-y-3" aria-labelledby="nearby-heading">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="nearby-heading" className="text-lg font-extrabold text-[#0F172A]">
            Buka di dekatmu
          </h2>
          <span className="text-xs font-medium text-slate-600">
            Langsung datang / WA
          </span>
        </div>

        {isRadiusEmpty ? (
          <div
            data-testid="buyer-radius-empty-state"
            className="bg-white border border-orange-200 rounded-2xl p-5 text-center space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#EA580C] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-[#0F172A]">
                Belum ada pedagang yang buka di radius{' '}
                {selectedRadius !== null ? formatDistance(selectedRadius) : ''}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Coba perluas jangkauan pencarianmu agar pedagang yang sedang buka di sekitar Kampus 2 UHB terlihat.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSelectRadius(500)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold"
              >
                Perluas ke 500 m
              </button>
              <button
                type="button"
                onClick={() => onSelectRadius(1000)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold"
              >
                Perluas ke 1 km
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-bold text-[#0F172A]">
              Tidak ada pedagang yang cocok dengan pencarianmu.
            </p>
            <p className="text-xs text-slate-600">
              Coba kata kunci lain, perbesar radius, atau pilih kategori Semua.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('Semua');
                onSelectRadius(null);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
            >
              Tampilkan Semua Pedagang
            </button>
          </div>
        ) : (
          <div className="space-y-3" data-testid="buyer-merchant-list">
            {filtered.map((merchant) => {
              const status = getMerchantStatus(merchant);
              const isFav = favoriteMerchantIds.includes(merchant.id);
              const availableCount = merchant.products.filter(
                (p) => p.stock === 'Tersedia'
              ).length;
              const sampleProducts = merchant.products.slice(0, 2);

              return (
                <article
                  key={merchant.id}
                  className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-2xs transition-colors hover:border-orange-300"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenMerchantDetail(merchant.id)}
                      className="flex-1 min-w-0 flex items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#EA580C] rounded-xl"
                    >
                      <VisualThumbnail
                        src={merchant.imageUrl}
                        alt={merchant.name}
                        category={merchant.category}
                        className="w-16 h-16 rounded-xl"
                      />

                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="text-base font-bold text-[#0F172A] leading-tight truncate">
                          {merchant.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-600 truncate">
                          {merchant.type} · {merchant.subCategory} ·{' '}
                          <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                            {formatDistance(merchant.distanceMeters)}
                          </span>
                        </p>
                        <div className="pt-0.5">
                          <StatusBadge merchant={merchant} showSubLabel compact />
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavoriteMerchant(merchant.id)}
                      aria-label={
                        isFav
                          ? `Hapus ${merchant.name} dari favorit`
                          : `Simpan ${merchant.name} ke favorit`
                      }
                      aria-pressed={isFav}
                      className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors border ${
                        isFav
                          ? 'bg-orange-50 border-orange-200 text-[#EA580C]'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-[#EA580C]'
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${isFav ? 'fill-[#EA580C]' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Quick Stock Preview */}
                  <button
                    type="button"
                    onClick={() => onOpenMerchantDetail(merchant.id)}
                    className="mt-3 pt-2.5 border-t border-slate-100 w-full flex items-center justify-between gap-2 text-left"
                  >
                    <div className="text-xs text-slate-700 truncate">
                      {sampleProducts.length > 0 ? (
                        <>
                          <span className="font-semibold">{sampleProducts[0].name}</span>{' '}
                          <span className="font-mono tabular-nums">
                            {formatRupiah(sampleProducts[0].price)}
                          </span>
                          {sampleProducts.length > 1 && (
                            <span className="text-slate-500">
                              {' '}
                              · +{merchant.products.length - 1} lainnya
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-500">Lihat daftar dagangan</span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        status.isOperational && availableCount > 0
                          ? 'text-[#16A34A]'
                          : 'text-slate-500'
                      }`}
                    >
                      {availableCount > 0
                        ? `${availableCount} tersedia`
                        : 'Cek detail'}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
