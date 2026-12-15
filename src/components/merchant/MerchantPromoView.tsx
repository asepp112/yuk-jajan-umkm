import { useState } from 'react';
import { Check, Megaphone, ShieldCheck } from 'lucide-react';
import type { Merchant } from '../../types/yukjajan';
import { formatRupiah } from '../../utils/yukjajanLogic';

interface MerchantPromoViewProps {
  merchant: Merchant;
  onActivatePromo: (
    merchantId: string,
    packageName: '7 Hari' | '30 Hari',
    headline: string,
    subtext: string,
    price: number
  ) => void;
  onDeactivatePromo: (merchantId: string) => void;
}

const PROMO_PACKAGES: Array<{
  name: '7 Hari' | '30 Hari';
  price: number;
  desc: string;
}> = [
  {
    name: '7 Hari',
    price: 15000,
    desc: 'Tampil di spanduk Promo Minggu Ini Beranda pembeli sekitar.',
  },
  {
    name: '30 Hari',
    price: 45000,
    desc: 'Tampil penuh 1 bulan di Beranda + prioritas pencarian sekitar.',
  },
];

export function MerchantPromoView({
  merchant,
  onActivatePromo,
  onDeactivatePromo,
}: MerchantPromoViewProps) {
  const [selectedPkg, setSelectedPkg] = useState<'7 Hari' | '30 Hari'>(
    merchant.promo.packageName || '7 Hari'
  );
  const [headline, setHeadline] = useState(
    merchant.promo.headline || `Promo Spesial: ${merchant.name}`
  );
  const [subtext, setSubtext] = useState(
    merchant.promo.subtext || 'Datang langsung atau hubungi WhatsApp untuk cek stok hari ini!'
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const chosen =
    PROMO_PACKAGES.find((p) => p.name === selectedPkg) ?? PROMO_PACKAGES[0];

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHeadline = headline.trim() || `Promo Spesial: ${merchant.name}`;
    const cleanSubtext =
      subtext.trim() || 'Promo terbatas minggu ini di sekitar UHB Purwokerto.';
    onActivatePromo(
      merchant.id,
      chosen.name,
      cleanHeadline,
      cleanSubtext,
      chosen.price
    );
    setSavedNotice(
      `Paket Promosi ${chosen.name} aktif! Spanduk sudah tampil di Beranda Pembeli.`
    );
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h2 className="text-lg font-extrabold text-[#0F172A]">Promosi Usaha</h2>
        <p className="text-xs text-slate-600">
          Tarik lebih banyak pembeli sekitar Kampus 2 UHB Purwokerto.
        </p>
      </div>

      {/* Free Core Guarantee */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-emerald-950 space-y-0.5">
          <p className="font-extrabold">Fitur dasar YukJajan tetap GRATIS</p>
          <p className="text-emerald-800">
            Status buka/tutup, daftar produk, dan Pedagang Konek tidak dipungut biaya. Paket promosi hanya opsional.
          </p>
        </div>
      </div>

      {/* Package Selection */}
      <form onSubmit={handleActivate} className="space-y-3">
        <div className="space-y-2">
          <span className="text-xs font-extrabold text-[#0F172A] block">
            Pilih Paket Tampil di Beranda
          </span>
          <div className="grid grid-cols-1 gap-2.5">
            {PROMO_PACKAGES.map((pkg) => {
              const selected = selectedPkg === pkg.name;
              return (
                <button
                  key={pkg.name}
                  type="button"
                  onClick={() => setSelectedPkg(pkg.name)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                    selected
                      ? 'bg-orange-50 border-[#EA580C]'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#0F172A]">
                      Paket {pkg.name}
                    </span>
                    <span className="text-sm font-mono tabular-nums font-extrabold text-[#EA580C]">
                      {formatRupiah(pkg.price)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{pkg.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="space-y-1">
            <label htmlFor="promo-headline" className="text-xs font-bold text-slate-700 block">
              Judul Spanduk Promo
            </label>
            <input
              id="promo-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0F172A]"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="promo-subtext" className="text-xs font-bold text-slate-700 block">
              Keterangan Singkat
            </label>
            <input
              id="promo-subtext"
              type="text"
              value={subtext}
              onChange={(e) => setSubtext(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-extrabold flex items-center justify-center gap-2"
          >
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            <span>
              {merchant.promo.active
                ? `Perbarui Promo (${chosen.name})`
                : `Aktifkan Paket ${chosen.name} (${formatRupiah(chosen.price)})`}
            </span>
          </button>

          {merchant.promo.active && (
            <button
              type="button"
              onClick={() => {
                onDeactivatePromo(merchant.id);
                setSavedNotice('Promosi dinonaktifkan.');
              }}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-red-200 text-[#DC2626] text-xs font-bold"
            >
              Hentikan Promosi
            </button>
          )}
        </div>
      </form>

      {savedNotice && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs font-bold flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}
    </div>
  );
}
