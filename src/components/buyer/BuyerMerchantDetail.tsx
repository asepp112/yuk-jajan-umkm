import { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { Merchant } from '../../types/yukjajan';
import {
  buildWhatsAppLink,
  formatDistance,
  formatRupiah,
  getMerchantStatus,
  getSimilarOpenAlternatives,
} from '../../utils/yukjajanLogic';
import { StatusBadge, VisualThumbnail } from '../StatusBadge';

interface BuyerMerchantDetailProps {
  merchant: Merchant;
  allMerchants: Merchant[];
  favoriteMerchantIds: string[];
  favoriteProductIds: string[];
  onToggleFavoriteMerchant: (merchantId: string) => void;
  onToggleFavoriteProduct: (productId: string) => void;
  onNavigateToMap: (merchantId: string) => void;
  onSelectMerchantDetail: (merchantId: string) => void;
  onTrackWhatsAppClick: (merchantId: string) => void;
  onBack: () => void;
}

export function BuyerMerchantDetail({
  merchant,
  allMerchants,
  favoriteMerchantIds,
  favoriteProductIds,
  onToggleFavoriteMerchant,
  onToggleFavoriteProduct,
  onNavigateToMap,
  onSelectMerchantDetail,
  onTrackWhatsAppClick,
  onBack,
}: BuyerMerchantDetailProps) {
  const [contactModal, setContactModal] = useState<{
    type: 'wa' | 'tel';
    productName?: string;
  } | null>(null);

  const isMerchantFav = favoriteMerchantIds.includes(merchant.id);
  const status = getMerchantStatus(merchant);
  const alternatives =
    status.code === 'TUTUP'
      ? getSimilarOpenAlternatives(merchant, allMerchants, 2)
      : [];

  const waUrl = buildWhatsAppLink(merchant, contactModal?.productName);
  const waPreviewMessage = decodeURIComponent(waUrl.split('text=')[1] ?? '');

  return (
    <div className="space-y-4 pb-6" data-testid="merchant-detail-view">
      {/* Top Back & Favorite */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavoriteMerchant(merchant.id)}
          aria-pressed={isMerchantFav}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
            isMerchantFav
              ? 'bg-orange-50 border-orange-300 text-[#EA580C]'
              : 'bg-white border-slate-300 text-[#0F172A]'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${isMerchantFav ? 'fill-[#EA580C]' : ''}`}
            aria-hidden="true"
          />
          <span>{isMerchantFav ? 'Pedagang Favorit' : 'Simpan Favorit'}</span>
        </button>
      </div>

      {/* Merchant Identity Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3.5">
          <VisualThumbnail
            src={merchant.imageUrl}
            alt={merchant.name}
            category={merchant.category}
            className="w-20 h-20 rounded-2xl"
          />
          <div className="flex-1 min-w-0 space-y-1">
            <h2 className="text-lg font-extrabold text-[#0F172A] leading-tight">
              {merchant.name}
            </h2>
            <p className="text-xs font-medium text-slate-600">
              {merchant.type} · {merchant.subCategory}
            </p>
            <div className="pt-1">
              <StatusBadge merchant={merchant} showSubLabel />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>
              {merchant.location.landmark} (
              <span className="font-mono tabular-nums font-bold">
                {formatDistance(merchant.distanceMeters)}
              </span>
              )
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>
              {merchant.type === 'Menetap' ? 'Jam buka biasa: ' : 'Biasanya keliling: '}
              <strong className="text-[#0F172A]">{merchant.usualHours}</strong>
            </span>
          </div>
          <p className="text-[11px] text-slate-500 pt-0.5">
            {status.subLabel} · Transaksi langsung antara pembeli & pedagang.
          </p>
        </div>

        {/* 3 Direct Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onTrackWhatsAppClick(merchant.id);
              setContactModal({ type: 'wa' });
            }}
            className="min-h-[46px] px-2 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setContactModal({ type: 'tel' })}
            className="min-h-[46px] px-2 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Telepon</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToMap(merchant.id)}
            className="min-h-[46px] px-2 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Arahkan</span>
          </button>
        </div>
      </div>

      {/* Edge-case Notice: LOKASI LAMA */}
      {status.code === 'LOKASI_LAMA' && (
        <div className="bg-slate-100 border border-slate-300 rounded-2xl p-3.5 text-xs text-slate-700 space-y-1">
          <p className="font-extrabold text-[#0F172A]">
            Perhatian: Lokasi Belum Diperbarui ({status.subLabel})
          </p>
          <p>
            Pin di peta menunjukkan titik terakhir yang tercatat, bukan posisi langsung saat ini. Hubungi pedagang lewat WhatsApp/Telepon sebelum berangkat.
          </p>
        </div>
      )}

      {/* Edge-case Notice: TUTUP -> Saran Alternatif Terdekat yang Buka */}
      {status.code === 'TUTUP' && alternatives.length > 0 && (
        <section
          className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 space-y-2.5"
          aria-label="Saran alternatif pedagang buka terdekat"
        >
          <div className="space-y-0.5">
            <h3 className="text-xs font-extrabold text-[#0F172A]">
              Pedagang sedang tutup · Alternatif buka di dekatmu
            </h3>
            <p className="text-[11px] text-slate-600">
              Cek pedagang lain yang sedang aktif sekarang:
            </p>
          </div>
          <div className="space-y-2">
            {alternatives.map((alt) => (
              <button
                key={alt.id}
                type="button"
                onClick={() => onSelectMerchantDetail(alt.id)}
                className="w-full min-h-[48px] bg-white border border-orange-200 rounded-xl p-2.5 flex items-center justify-between gap-2 text-left hover:border-[#EA580C]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A] truncate">
                    {alt.name}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {alt.category} · {formatDistance(alt.distanceMeters)}
                  </p>
                </div>
                <StatusBadge merchant={alt} compact />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Contact / WhatsApp Preview Drawer */}
      {contactModal && (
        <div
          className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-3"
          role="region"
          aria-label="Konfirmasi hubungi pedagang"
        >
          {contactModal.type === 'wa' ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Pesan WhatsApp Otomatis
                </h3>
                <button
                  type="button"
                  onClick={() => setContactModal(null)}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2 py-1"
                >
                  Tutup
                </button>
              </div>
              <p className="text-xs bg-white border border-orange-200 rounded-xl p-3 text-slate-800 leading-relaxed">
                "{waPreviewMessage}"
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Lanjut ke WhatsApp ({merchant.phone})</span>
              </a>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Telepon Langsung Pedagang
                </h3>
                <button
                  type="button"
                  onClick={() => setContactModal(null)}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2 py-1"
                >
                  Tutup
                </button>
              </div>
              <p className="text-xs text-slate-700">
                Nomor telepon {merchant.ownerName}:{' '}
                <strong className="font-mono tabular-nums text-[#0F172A]">
                  {merchant.phone}
                </strong>
              </p>
              <a
                href={`tel:${merchant.phone}`}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Panggil Sekarang</span>
              </a>
            </>
          )}
        </div>
      )}

      {/* Product List (No cart / No buy buttons) */}
      <section className="space-y-2.5" aria-labelledby="products-heading">
        <div className="flex items-center justify-between">
          <h3 id="products-heading" className="text-base font-extrabold text-[#0F172A]">
            Daftar Produk ({merchant.products.length})
          </h3>
          <span className="text-[11px] font-medium text-slate-600">
            Cek stok tanpa keranjang
          </span>
        </div>

        <div className="space-y-2.5">
          {merchant.products.map((product) => {
            const isProdFav = favoriteProductIds.includes(product.id);
            const isAvailable = product.stock === 'Tersedia';

            return (
              <div
                key={product.id}
                className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3"
              >
                <VisualThumbnail
                  src={product.imageUrl}
                  alt={product.name}
                  category={product.category}
                  className="w-14 h-14 rounded-xl"
                />

                <div className="flex-1 min-w-0 space-y-1">
                  <h4 className="text-sm font-bold text-[#0F172A] truncate">
                    {product.name}
                  </h4>
                  <p className="text-xs font-semibold text-slate-700 font-mono tabular-nums">
                    {formatRupiah(product.price)}{' '}
                    <span className="font-sans font-normal text-slate-500">
                      / {product.unit}
                    </span>
                  </p>
                  <div className="flex items-center gap-2">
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
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavoriteProduct(product.id)}
                  aria-label={
                    isProdFav
                      ? `Hapus ${product.name} dari produk favorit`
                      : `Favoritkan ${product.name}`
                  }
                  aria-pressed={isProdFav}
                  className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                    isProdFav
                      ? 'bg-orange-50 border-orange-200 text-[#EA580C]'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-[#EA580C]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isProdFav ? 'fill-[#EA580C]' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
