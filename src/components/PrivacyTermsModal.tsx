import { useEffect } from 'react';
import { FileText, MapPin, Radio, ShieldCheck, X } from 'lucide-react';

interface PrivacyTermsModalProps {
  open: boolean;
  roleLabel: 'Pembeli' | 'Pedagang';
  onClose: () => void;
}

export function PrivacyTermsModal({
  open,
  roleLabel,
  onClose,
}: PrivacyTermsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-terms-title"
      data-testid="privacy-terms-modal"
    >
      <div
        className="w-full max-w-md max-h-[85dvh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-[#FDF8F2]">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="privacy-terms-title"
                className="text-sm font-extrabold text-[#0F172A] truncate"
              >
                Kebijakan Privasi & Syarat Ketentuan
              </h2>
              <p className="text-[11px] text-slate-600">
                Transparansi Izin Lokasi · Mode {roleLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kebijakan Privasi"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs text-slate-700 leading-relaxed">
          <section className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 space-y-1.5">
            <h3 className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span>1. Izin Lokasi Latar Depan (Pedagang Konek)</span>
            </h3>
            <p>
              Khusus <strong>pedagang keliling</strong> yang menekan{' '}
              <em>Mulai berbagi lokasi</em>, aplikasi menjalankan{' '}
              <strong>Foreground Location Service</strong> agar posisi gerobak tetap akurat saat layar terkunci.
            </p>
            <ul className="list-disc pl-4 space-y-1 text-slate-700">
              <li>
                Selama aktif, notifikasi status permanen selalu muncul dan sesi dapat dihentikan kapan saja dengan tombol{' '}
                <strong>Berhenti berbagi lokasi</strong>.
              </li>
              <li>
                Interval pengiriman GPS adaptif hemat baterai: <strong>15–30 detik</strong> saat bergerak,{' '}
                <strong>60–120 detik</strong> saat berhenti.
              </li>
              <li>
                Jika sinyal terputus melewati 15 menit, status otomatis berubah menjadi{' '}
                <strong>LOKASI LAMA</strong> agar pembeli tidak terkecoh.
              </li>
              <li>
                Pembeli <strong>hanya melihat titik koordinat terbaru</strong>; riwayat rute atau jejak perjalanan tidak dibagikan ke publik.
              </li>
            </ul>
          </section>

          <section className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <h3 className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
              <span>2. Privasi Lokasi Pembeli</span>
            </h3>
            <p>
              Koordinat pembeli hanya dipakai untuk menghitung jarak (meter) ke pedagang terdekat dan memicu pengingat radius pilihan (100 m – 1 km). Lokasi pembeli{' '}
              <strong>tidak pernah ditampilkan ke pedagang atau pengguna lain</strong>, dan izin GPS dapat ditunda kapan saja.
            </p>
          </section>

          <section className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#0F172A] shrink-0" aria-hidden="true" />
              <span>3. Syarat & Ketentuan Layanan</span>
            </h3>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                YukJajan bukan marketplace dengan keranjang belanja atau payment gateway produk. Transaksi dan pembayaran dilakukan langsung di tempat atau lewat WhatsApp/Telepon.
              </li>
              <li>
                Fitur dasar pedagang gratis selamanya; paket promosi berbayar (7/30 hari) diverifikasi manual oleh Admin Web melalui unggahan bukti transfer.
              </li>
              <li>
                Admin Web berhak menurunkan foto produk yang buram, menyesatkan, atau tidak pantas demi kenyamanan warga sekitar Kampus 2 UHB Purwokerto.
              </li>
            </ul>
          </section>
        </div>

        <div className="p-3.5 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold"
          >
            Saya Mengerti & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
