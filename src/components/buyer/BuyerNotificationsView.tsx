import { useState } from 'react';
import { Bell, BellRing, Clock, RotateCcw, ShieldCheck } from 'lucide-react';
import type {
  AppNotification,
  CategoryFilter,
  CategoryRecord,
  Merchant,
  NotificationFilterMode,
  NotificationSettings,
  RadiusOption,
} from '../../types/yukjajan';
import { formatDistance } from '../../utils/yukjajanLogic';

interface BuyerNotificationsViewProps {
  merchants: Merchant[];
  categories: CategoryRecord[];
  settings: NotificationSettings;
  onUpdateSettings: (next: NotificationSettings) => void;
  notifications: AppNotification[];
  lastNotifiedAtMs: Record<string, number>;
  onSimulateMerchantPassing: (merchantId: string) => {
    ok: boolean;
    feedback: string;
  };
  onResetCooldowns: () => void;
  onMarkAllRead: () => void;
  onOpenMerchantDetail: (merchantId: string) => void;
}

const RADIUS_OPTIONS: RadiusOption[] = [100, 300, 500, 1000];

export function BuyerNotificationsView({
  merchants,
  categories,
  settings,
  onUpdateSettings,
  notifications,
  lastNotifiedAtMs,
  onSimulateMerchantPassing,
  onResetCooldowns,
  onMarkAllRead,
  onOpenMerchantDetail,
}: BuyerNotificationsViewProps) {
  const [simMerchantId, setSimMerchantId] = useState<string>(
    merchants.find((m) => m.id === 'bakso-mas-budi')?.id || merchants[0]?.id || ''
  );
  const [simFeedback, setSimFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const activeCategories = categories
    .filter((c) => c.active)
    .map((c) => c.name as Exclude<CategoryFilter, 'Semua'>);

  const handleSimulate = () => {
    const result = onSimulateMerchantPassing(simMerchantId);
    setSimFeedback({ ok: result.ok, text: result.feedback });
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Notifikasi & Radius
          </h2>
          <p className="text-xs text-slate-600">
            Terima kabar saat pedagang favorit lewat di dekatmu.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ ...settings, enabled: !settings.enabled })
          }
          aria-pressed={settings.enabled}
          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
            settings.enabled
              ? 'bg-[#16A34A] text-white'
              : 'bg-slate-200 text-slate-700'
          }`}
        >
          {settings.enabled ? 'Aktif' : 'Nonaktif'}
        </button>
      </div>

      {/* Radius & Filter Settings */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#0F172A] block">
            Jarak Radius Pemberitahuan
          </span>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Pilih radius notifikasi">
            {RADIUS_OPTIONS.map((rad) => {
              const selected = settings.radiusMeters === rad;
              return (
                <button
                  key={rad}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, radiusMeters: rad })
                  }
                  className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-mono tabular-nums font-bold border transition-colors ${
                    selected
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {formatDistance(rad)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-[#0F172A] block">
            Siapa yang boleh memberi kabar?
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'favorit', label: 'Hanya Favorit' },
                { id: 'kategori', label: 'Kategori' },
                { id: 'semua', label: 'Semua' },
              ] as Array<{ id: NotificationFilterMode; label: string }>
            ).map((opt) => {
              const selected = settings.filterMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, filterMode: opt.id })
                  }
                  className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    selected
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {settings.filterMode === 'kategori' && (
            <div className="pt-1">
              <label
                htmlFor="notif-category-select"
                className="text-xs font-medium text-slate-600 block mb-1"
              >
                Pilih kategori:
              </label>
              <select
                id="notif-category-select"
                value={settings.selectedCategory}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    selectedCategory: e.target.value as Exclude<CategoryFilter, 'Semua'>,
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F172A]"
              >
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Aturan jeda (cooldown) <strong className="text-[#0F172A]">60 menit</strong> per pedagang aktif agar HP tidak penuh spam.
          </span>
        </div>
      </section>

      {/* Simulasi Notifikasi Masuk */}
      <section className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <BellRing className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <span>Simulasi Notifikasi Masuk</span>
          </h3>
          {Object.keys(lastNotifiedAtMs).length > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetCooldowns();
                setSimFeedback(null);
              }}
              className="text-[11px] font-bold text-[#EA580C] hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Jeda</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="sim-merchant-select" className="text-xs font-medium text-slate-700 block">
            Pilih pedagang yang melintas / buka di sekitar:
          </label>
          <select
            id="sim-merchant-select"
            value={simMerchantId}
            onChange={(e) => setSimMerchantId(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-orange-200 bg-white text-xs font-bold text-[#0F172A]"
          >
            {merchants
              .filter((m) => m.verificationStatus !== 'Ditangguhkan')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.type} · {formatDistance(m.distanceMeters)})
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={handleSimulate}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold transition-colors"
          >
            Simulasikan Pedagang Lewat
          </button>
        </div>

        {simFeedback && (
          <div
            role="status"
            className={`p-3 rounded-xl text-xs font-semibold border ${
              simFeedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {simFeedback.text}
          </div>
        )}
      </section>

      {/* Notification Inbox */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            Riwayat Pemberitahuan ({notifications.length})
          </h3>
          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-bold text-[#EA580C] hover:underline"
            >
              Tandai dibaca
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center text-xs text-slate-600">
            Belum ada pemberitahuan masuk. Coba jalankan simulasi di atas.
          </div>
        ) : (
          <div className="space-y-2" data-testid="buyer-notification-list">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => onOpenMerchantDetail(notif.merchantId)}
                className={`w-full text-left rounded-2xl p-3.5 border transition-colors ${
                  notif.read
                    ? 'bg-white border-slate-200'
                    : 'bg-orange-50/70 border-orange-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      notif.read
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-[#EA580C] text-white'
                    }`}
                  >
                    <Bell className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0F172A] truncate">
                        {notif.title}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Baru saja
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-snug">
                      {notif.message}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
