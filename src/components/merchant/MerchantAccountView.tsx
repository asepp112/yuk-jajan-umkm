import { useState } from 'react';
import { ArrowRightLeft, Check, FileText, Store } from 'lucide-react';
import type { Merchant } from '../../types/yukjajan';
import { PrivacyTermsModal } from '../PrivacyTermsModal';

interface MerchantAccountViewProps {
  merchant: Merchant;
  onUpdateMerchantProfile: (
    merchantId: string,
    updates: { name: string; usualHours: string; phone: string; whatsapp: string }
  ) => void;
  onSwitchToBuyerMode: () => void;
}

export function MerchantAccountView({
  merchant,
  onUpdateMerchantProfile,
  onSwitchToBuyerMode,
}: MerchantAccountViewProps) {
  const [name, setName] = useState(merchant.name);
  const [usualHours, setUsualHours] = useState(merchant.usualHours);
  const [phone, setPhone] = useState(merchant.phone);
  const [saved, setSaved] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const digits = phone.replace(/[^0-9]/g, '');
    const wa = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    onUpdateMerchantProfile(merchant.id, {
      name: name.trim(),
      usualHours: usualHours.trim() || merchant.usualHours,
      phone: phone.trim() || merchant.phone,
      whatsapp: wa || merchant.whatsapp,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[#EA580C] flex items-center justify-center shrink-0">
          <Store className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#0F172A] truncate">
            {merchant.name}
          </h2>
          <p className="text-xs text-slate-600">
            {merchant.ownerName} · Pedagang {merchant.type}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
      >
        <h3 className="text-sm font-extrabold text-[#0F172A]">Informasi Usaha</h3>

        <div className="space-y-1">
          <label htmlFor="m-name" className="text-xs font-bold text-slate-700 block">
            Nama Usaha / Lapak
          </label>
          <input
            id="m-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0F172A]"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="m-hours" className="text-xs font-bold text-slate-700 block">
            Jam Operasional Biasa
          </label>
          <input
            id="m-hours"
            type="text"
            value={usualHours}
            onChange={(e) => setUsualHours(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="m-phone" className="text-xs font-bold text-slate-700 block">
            Nomor Telepon & WhatsApp
          </label>
          <input
            id="m-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono tabular-nums text-[#0F172A]"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Profil Disimpan</span>
            </>
          ) : (
            <span>Simpan Profil Usaha</span>
          )}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setPrivacyOpen(true)}
        className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
      >
        <FileText className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
        <span>Kebijakan Privasi & Syarat Ketentuan</span>
      </button>

      <button
        type="button"
        onClick={onSwitchToBuyerMode}
        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-2"
      >
        <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Mode Pembeli</span>
      </button>

      <PrivacyTermsModal
        open={privacyOpen}
        roleLabel="Pedagang"
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
