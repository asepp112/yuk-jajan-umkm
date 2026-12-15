import { useState } from 'react';
import { CheckCircle2, Heart, XCircle } from 'lucide-react';
import type { Merchant, ProductItem } from '../../types/yukjajan';
import { formatDistance, formatRupiah } from '../../utils/yukjajanLogic';
import { StatusBadge, VisualThumbnail } from '../StatusBadge';

interface BuyerFavoritesViewProps {
  merchants: Merchant[];
  favoriteMerchantIds: string[];
  favoriteProductIds: string[];
  onToggleFavoriteMerchant: (merchantId: string) => void;
  onToggleFavoriteProduct: (productId: string) => void;
  onOpenMerchantDetail: (merchantId: string) => void;
  onExploreHome: () => void;
}

export function BuyerFavoritesView({
  merchants,
  favoriteMerchantIds,
  favoriteProductIds,
  onToggleFavoriteMerchant,
  onToggleFavoriteProduct,
  onOpenMerchantDetail,
  onExploreHome,
}: BuyerFavoritesViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'produk' | 'pedagang'>('produk');

  const favMerchants = merchants.filter(
    (m) =>
      favoriteMerchantIds.includes(m.id) &&
      m.verificationStatus !== 'Ditangguhkan'
  );

  const favProducts: Array<{ product: ProductItem; merchant: Merchant }> = [];
  for (const merchant of merchants) {
    if (merchant.verificationStatus === 'Ditangguhkan') continue;
    for (const product of merchant.products) {
      if (favoriteProductIds.includes(product.id)) {
        favProducts.push({ product, merchant });
      }
    }
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="space-y-1">
        <h2 className="text-lg font-extrabold text-[#0F172A]">Favorit Saya</h2>
        <p className="text-xs text-slate-600">
          Pantau ketersediaan stok produk dan status buka pedagang langgananmu.
        </p>
      </div>

      {/* Sub-tabs: Produk Favorit | Pedagang Favorit */}
      <div
        className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/80 rounded-xl"
        role="tablist"
        aria-label="Kategori favorit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'produk'}
          onClick={() => setActiveSubTab('produk')}
          className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
            activeSubTab === 'produk'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          Produk Favorit ({favProducts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'pedagang'}
          onClick={() => setActiveSubTab('pedagang')}
          className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
            activeSubTab === 'pedagang'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          Pedagang Favorit ({favMerchants.length})
        </button>
      </div>

      {activeSubTab === 'produk' ? (
        favProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-bold text-[#0F172A]">
              Belum ada produk favorit.
            </p>
            <p className="text-xs text-slate-600">
              Ketuk ikon hati pada produk di halaman pedagang untuk memantau stoknya.
            </p>
            <button
              type="button"
              onClick={onExploreHome}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
            >
              Jelajahi Pedagang
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {favProducts.map(({ product, merchant }) => {
              const isAvailable = product.stock === 'Tersedia';
              return (
                <div
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenMerchantDetail(merchant.id)}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left"
                  >
                    <VisualThumbnail
                      src={product.imageUrl || merchant.imageUrl}
                      alt={product.name}
                      category={product.category}
                      className="w-14 h-14 rounded-xl"
                    />
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <h3 className="text-sm font-bold text-[#0F172A] truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-600 truncate">
                        {merchant.name} ·{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                          {formatRupiah(product.price)}
                        </span>
                        /{product.unit}
                      </p>
                      <div className="pt-1 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isAvailable
                              ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                              : 'bg-red-50 text-[#DC2626] border border-red-200'
                          }`}
                        >
                          {isAvailable ? (
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{product.stock}</span>
                        </span>
                        <StatusBadge merchant={merchant} compact />
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavoriteProduct(product.id)}
                    aria-label={`Hapus ${product.name} dari produk favorit`}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-orange-50 border border-orange-200 text-[#EA580C] flex items-center justify-center shrink-0"
                  >
                    <Heart className="w-4 h-4 fill-[#EA580C]" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : favMerchants.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#0F172A]">
            Belum ada pedagang favorit.
          </p>
          <p className="text-xs text-slate-600">
            Simpan pedagang langgananmu agar dapat pengingat saat mereka buka atau lewat.
          </p>
          <button
            type="button"
            onClick={onExploreHome}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
          >
            Cari Pedagang Sekitar
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {favMerchants.map((merchant) => (
            <div
              key={merchant.id}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={() => onOpenMerchantDetail(merchant.id)}
                className="flex-1 min-w-0 flex items-center gap-3 text-left"
              >
                <VisualThumbnail
                  src={merchant.imageUrl}
                  alt={merchant.name}
                  category={merchant.category}
                  className="w-14 h-14 rounded-xl"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-sm font-bold text-[#0F172A] truncate">
                    {merchant.name}
                  </h3>
                  <p className="text-xs text-slate-600 truncate">
                    {merchant.type} ·{' '}
                    <span className="font-mono tabular-nums font-semibold">
                      {formatDistance(merchant.distanceMeters)}
                    </span>
                  </p>
                  <StatusBadge merchant={merchant} showSubLabel compact />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavoriteMerchant(merchant.id)}
                aria-label={`Hapus ${merchant.name} dari pedagang favorit`}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-orange-50 border border-orange-200 text-[#EA580C] flex items-center justify-center shrink-0"
              >
                <Heart className="w-4 h-4 fill-[#EA580C]" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
