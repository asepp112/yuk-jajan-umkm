import { useState } from 'react';
import { ArrowRightLeft, FileText, MapPin, RotateCcw, Shield, Store, User } from 'lucide-react';
import type { BuyerPreferences, CategoryFilter, CategoryRecord } from '../../types/yukjajan';
import { PrivacyTermsModal } from '../PrivacyTermsModal';

interface BuyerAccountViewProps {
  favoriteMerchantsCount: number;
  favoriteProductsCount: number;
  preferences: BuyerPreferences;
  categories: CategoryRecord[];
  onUpdatePreferences: (next: BuyerPreferences) => void;
  onSwitchToMerchantMode: () => void;
  onResetDemoData: () => void;
}

export function BuyerAccountView({
  favoriteMerchantsCount,
  favoriteProductsCount,
  preferences,
  categories,
  onUpdatePreferences,
  onSwitchToMerchantMode,
  onResetDemoData,
}: BuyerAccountViewProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const activeCategories = categories
    .filter((c) => c.active)
    .map((c) => c.name as Exclude<CategoryFilter, 'Semua'>);

  const togglePreferredCategory = (cat: Exclude<CategoryFilter, 'Semua'>) => {
    const exists = preferences.preferredCategories.includes(cat);
    const next = exists
      ? preferences.preferredCategories.filter((c) => c !== cat)
      : [...preferences.preferredCategories, cat];
    onUpdatePreferences({ ...preferences, preferredCategories: next });
  };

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
            <span>Sekitar Kampus 2 UHB, Purwokerto</span>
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

      {/* Preferensi Kategori Pembeli */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
        <h3 className="text-sm font-extrabold text-[#0F172A]">
          Preferensi Kategori Jajanan
        </h3>
        <p className="text-xs text-slate-600">
          Pilih kategori yang paling sering kamu cari di sekitar kampus:
        </p>
        <div className="flex flex-wrap gap-2">
          {activeCategories.map((cat) => {
            const active = preferences.preferredCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => togglePreferredCategory(cat)}
                aria-pressed={active}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Pengaturan Izin Lokasi (Bisa Ditunda/Diatur) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>Izin Lokasi Pembeli</span>
            </h3>
            <p className="text-xs text-slate-600">
              Lokasi pembeli tidak pernah ditampilkan ke publik.
            </p>
          </div>
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${
              preferences.locationPermission === 'granted'
                ? 'bg-emerald-50 text-[#16A34A]'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {preferences.locationPermission === 'granted' ? 'Aktif' : 'Ditunda'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({ ...preferences, locationPermission: 'granted' })
            }
            className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border ${
              preferences.locationPermission === 'granted'
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Izinkan GPS Sekitar
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({ ...preferences, locationPermission: 'deferred' })
            }
            className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border ${
              preferences.locationPermission === 'deferred'
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Tunda (Manual UHB)
          </button>
        </div>
      </section>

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
        <h3 className="text-xs font-bold text-slate-700">Kepatuhan & Prototipe</h3>
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-100"
        >
          <FileText className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          <span>Kebijakan Privasi & Syarat Ketentuan</span>
        </button>
        <button
          type="button"
          onClick={onResetDemoData}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Kembalikan Data Awal Purwokerto</span>
        </button>
      </div>

      <PrivacyTermsModal
        open={privacyOpen}
        roleLabel="Pembeli"
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
