import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  ImagePlus,
  Megaphone,
  Receipt,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { Merchant } from '../../types/yukjajan';
import { SAMPLE_TRANSFER_PROOF_SVG } from '../../data/purwokertoSeed';
import { compressImageFile } from '../../utils/imageCompression';
import {
  formatRupiah,
  getPromoRemainingLabel,
  isPromoExpiringSoon,
} from '../../utils/yukjajanLogic';

interface MerchantPromoViewProps {
  merchant: Merchant;
  onRequestPromoPayment: (
    merchantId: string,
    packageName: '7 Hari' | '30 Hari',
    headline: string,
    subtext: string,
    price: number
  ) => void;
  onSubmitPromoProof: (
    merchantId: string,
    proofImageUrl: string,
    proofSizeInfo?: string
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
  onRequestPromoPayment,
  onSubmitPromoProof,
  onDeactivatePromo,
}: MerchantPromoViewProps) {
  const [selectedPkg, setSelectedPkg] = useState<'7 Hari' | '30 Hari'>(
    merchant.promo.packageName || '7 Hari'
  );
  const [headline, setHeadline] = useState(
    merchant.promo.headline || `Promo Spesial: ${merchant.name}`
  );
  const [subtext, setSubtext] = useState(
    merchant.promo.subtext ||
      'Datang langsung atau hubungi WhatsApp untuk cek stok hari ini!'
  );
  const [proofUrl, setProofUrl] = useState<string>(
    merchant.promo.proofImageUrl || ''
  );
  const [proofSizeInfo, setProofSizeInfo] = useState<string>(
    merchant.promo.proofSizeInfo || ''
  );
  const [isCompressingProof, setIsCompressingProof] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);

  const chosen =
    PROMO_PACKAGES.find((p) => p.name === selectedPkg) ?? PROMO_PACKAGES[0];
  const promoStatus = merchant.promo.status;
  const expiringSoon = isPromoExpiringSoon(merchant.promo);

  const handleStartOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHeadline = headline.trim() || `Promo Spesial: ${merchant.name}`;
    const cleanSubtext =
      subtext.trim() || 'Promo terbatas minggu ini di sekitar UHB Purwokerto.';
    onRequestPromoPayment(
      merchant.id,
      chosen.name,
      cleanHeadline,
      cleanSubtext,
      chosen.price
    );
    setProofError(null);
    setSavedNotice(
      `Tagihan Paket ${chosen.name} (${formatRupiah(chosen.price)}) dibuat. Silakan transfer dan unggah bukti bayar.`
    );
  };

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingProof(true);
    setProofError(null);
    try {
      const res = await compressImageFile(file, {
        maxWidth: 900,
        maxHeight: 900,
        quality: 0.78,
      });
      setProofUrl(res.dataUrl);
      setProofSizeInfo(`${res.originalLabel} → ${res.compressedLabel}`);
    } catch {
      setProofError('Gagal memproses foto bukti transfer.');
    } finally {
      setIsCompressingProof(false);
      e.target.value = '';
    }
  };

  const handleSendProof = () => {
    if (!proofUrl) {
      setProofError('Unggah foto bukti transfer atau QRIS terlebih dahulu.');
      return;
    }
    onSubmitPromoProof(merchant.id, proofUrl, proofSizeInfo || undefined);
    setProofError(null);
    setSavedNotice(
      'Bukti pembayaran dikirim! Menunggu verifikasi Admin Web sebelum banner tayang.'
    );
  };

  const activeStepIndex =
    promoStatus === 'Aktif'
      ? 2
      : promoStatus === 'Diverifikasi Admin'
        ? 1
        : promoStatus === 'Menunggu Pembayaran' || promoStatus === 'Ditolak'
          ? 0
          : -1;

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

      {/* Expiring Soon (< 2 Days) Reminder Banner */}
      {expiringSoon && (
        <div
          role="alert"
          data-testid="promo-expiring-soon-banner"
          className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-amber-950 space-y-1">
            <p className="font-extrabold">
              Pengingat: Masa promo kurang dari 2 hari (
              {getPromoRemainingLabel(merchant.promo.expiresAtMs)})
            </p>
            <p className="text-amber-900">
              Segera perpanjang paket agar spanduk promomu tidak turun otomatis dari Beranda pembeli.
            </p>
          </div>
        </div>
      )}

      {/* Alur Status Promo (Menunggu Pembayaran -> Diverifikasi Admin -> Aktif) */}
      {promoStatus !== 'Nonaktif' && (
        <section
          aria-label="Alur status promosi lokal"
          className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-3"
          data-testid="promo-status-tracker"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#0F172A]">
              Status Pengajuan Promo
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                promoStatus === 'Aktif'
                  ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                  : promoStatus === 'Diverifikasi Admin'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : promoStatus === 'Ditolak'
                      ? 'bg-red-50 text-[#DC2626] border border-red-200'
                      : 'bg-orange-50 text-[#EA580C] border border-orange-200'
              }`}
            >
              {promoStatus}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center">
            {[
              { label: 'Menunggu Pembayaran', idx: 0 },
              { label: 'Diverifikasi Admin', idx: 1 },
              { label: 'Aktif', idx: 2 },
            ].map((step) => {
              const reached = activeStepIndex >= step.idx;
              const isCurrent = activeStepIndex === step.idx;
              return (
                <div
                  key={step.label}
                  className={`p-2 rounded-xl border text-[10px] font-bold leading-tight ${
                    isCurrent
                      ? 'bg-orange-50 border-[#EA580C] text-[#0F172A]'
                      : reached
                        ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <span className="block font-mono mb-0.5">0{step.idx + 1}</span>
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>

          {promoStatus === 'Aktif' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-extrabold text-[#16A34A] truncate">
                  {merchant.promo.headline}
                </p>
                <p className="text-[11px] text-emerald-900">
                  Paket {merchant.promo.packageName} ·{' '}
                  {getPromoRemainingLabel(merchant.promo.expiresAtMs)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onDeactivatePromo(merchant.id);
                  setSavedNotice('Promosi dihentikan.');
                }}
                className="min-h-[36px] px-3 py-1 rounded-lg border border-red-200 bg-white text-[#DC2626] text-[11px] font-bold shrink-0"
              >
                Hentikan
              </button>
            </div>
          )}

          {promoStatus === 'Ditolak' && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] flex items-start gap-2">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-extrabold">Bukti Transfer Ditolak Admin</p>
                <p className="text-red-800 mt-0.5">
                  {merchant.promo.rejectionReason ||
                    'Nominal atau foto bukti transfer kurang jelas. Silakan unggah ulang di bawah.'}
                </p>
              </div>
            </div>
          )}

          {promoStatus === 'Diverifikasi Admin' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-start gap-2 text-xs text-amber-950">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-extrabold">
                    Menunggu Pemeriksaan Admin Web
                  </p>
                  <p className="text-amber-900">
                    Bukti transfer Paket {merchant.promo.packageName} sudah masuk. Begitu disetujui di menu Iklan Admin Web, banner langsung aktif.
                  </p>
                </div>
              </div>
              {merchant.promo.proofImageUrl && (
                <img
                  src={merchant.promo.proofImageUrl}
                  alt="Bukti transfer terkirim"
                  className="w-full h-28 object-contain rounded-lg border border-amber-200 bg-white p-1"
                />
              )}
            </div>
          )}
        </section>
      )}

      {/* Upload Bukti Transfer Step when Menunggu Pembayaran or Ditolak */}
      {(promoStatus === 'Menunggu Pembayaran' || promoStatus === 'Ditolak') && (
        <section
          className="bg-white border-2 border-[#EA580C] rounded-2xl p-4 space-y-3"
          data-testid="promo-payment-proof-panel"
        >
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Pembayaran & Unggah Bukti Transfer
            </h3>
          </div>

          <div className="p-3 rounded-xl bg-[#FDF8F2] border border-orange-200 text-xs space-y-1">
            <p className="font-bold text-[#0F172A]">
              Transfer ke BRI YukJajan UMKM: <span className="font-mono">0077-01-044512-50-2</span>
            </p>
            <p className="text-slate-600">
              Total Tagihan Paket {merchant.promo.packageName || chosen.name}:{' '}
              <strong className="text-[#EA580C] font-mono tabular-nums">
                {formatRupiah(merchant.promo.pricePerPeriod ?? chosen.price)}
              </strong>
            </p>
          </div>

          {proofError && (
            <p role="alert" className="text-xs font-bold text-[#DC2626] bg-red-50 p-2.5 rounded-xl border border-red-200">
              {proofError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <label className="min-h-[42px] px-3 py-2 rounded-xl border border-orange-300 bg-orange-50 text-[#EA580C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-orange-100">
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              <span>{isCompressingProof ? 'Mengompresi...' : 'Unggah Bukti Transfer'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadProof}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setProofUrl(SAMPLE_TRANSFER_PROOF_SVG);
                setProofSizeInfo('920 KB → 44 KB');
                setProofError(null);
              }}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100"
            >
              Pakai Contoh Bukti
            </button>
          </div>

          {proofUrl && (
            <div className="space-y-1.5">
              <img
                src={proofUrl}
                alt="Pratinjau bukti transfer"
                className="w-full h-32 object-contain rounded-xl border border-slate-200 bg-slate-50 p-1"
              />
              {proofSizeInfo && (
                <p className="text-[11px] font-mono tabular-nums font-bold text-[#16A34A]">
                  Bukti dikompresi: {proofSizeInfo}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSendProof}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-extrabold"
          >
            Kirim Bukti Pembayaran ke Admin
          </button>
        </section>
      )}

      {/* Package Selection Form */}
      <form onSubmit={handleStartOrder} className="space-y-3">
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
              {promoStatus === 'Aktif'
                ? `Perpanjang / Ajukan Paket ${chosen.name} (${formatRupiah(chosen.price)})`
                : `Buat Tagihan Paket ${chosen.name} (${formatRupiah(chosen.price)})`}
            </span>
          </button>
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
