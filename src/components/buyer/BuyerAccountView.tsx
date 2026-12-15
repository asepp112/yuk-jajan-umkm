import { ArrowRightLeft, MapPin, RotateCcw, Store, User } from 'lucide-react';

interface BuyerAccountViewProps {
  favoriteMerchantsCount: number;
  favoriteProductsCount: number;
  onSwitchToMerchantMode: () => void;
  onResetDemoData: () => void;
}

export function BuyerAccountView({
  favoriteMerchantsCount,
  favoriteProductsCount,
  onSwitchToMerchantMode,
  onResetDemoData,
}: BuyerAccountViewProps) {
  return (
    <div className="space-y-4 pb-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-2xl bg-orange-100 text-[#EA580C] flex items-center justify-center shrink-0">
          <User className="w-7 h-7" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#0F172A] truncate">
            Nadia Kusuma
          </h2>
          <p className="text-xs text-slate-600 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>Sekitar UHB Kampus 2, Purwokerto</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
          <span className="text-xs font-medium text-slate-600 block">
            Pedagang Favorit
          </span>
          <span className="text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
            {favoriteMerchantsCount}
          </span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
          <span className="text-xs font-medium text-slate-600 block">
            Produk Favorit
          </span>
          <span className="text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
            {favoriteProductsCount}
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <Store className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Punya usaha atau berjualan keliling?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              YukJajan menggunakan satu akun untuk pembeli dan pedagang. Pindah mode kapan saja tanpa daftar ulang.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToMerchantMode}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
          <span>Pindah ke Mode Pedagang</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
        <h3 className="text-xs font-bold text-slate-700">Pengaturan Prototipe</h3>
        <button
          type="button"
          onClick={onResetDemoData}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Kembalikan Data Awal Purwokerto</span>
        </button>
      </div>
    </div>
  );
}
