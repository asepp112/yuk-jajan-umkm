import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Monitor,
  Smartphone,
  Store,
  UserCheck,
} from 'lucide-react';
import type {
  AdminReportRecord,
  AdminTab,
  AppNotification,
  AppRole,
  BuyerAccountRecord,
  BuyerTab,
  CategoryFilter,
  CategoryRecord,
  MapCoordinate,
  Merchant,
  MerchantTab,
  MovementState,
  NotificationSettings,
  ProductItem,
  VerificationStatus,
} from './types/yukjajan';
import {
  SEED_BUYER_ACCOUNTS,
  SEED_CATEGORIES,
  SEED_MERCHANTS,
  SEED_REPORTS,
} from './data/purwokertoSeed';
import {
  evaluateRadiusNotification,
  formatDistance,
  getMerchantStatus,
} from './utils/yukjajanLogic';
import { BuyerApp } from './components/buyer/BuyerApp';
import { MerchantApp } from './components/merchant/MerchantApp';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { StatusBadge } from './components/StatusBadge';

const STORAGE_KEY = 'yukjajan_mvp_state_v1';

interface PersistedState {
  merchants: Merchant[];
  categories: CategoryRecord[];
  buyers: BuyerAccountRecord[];
  reports: AdminReportRecord[];
  favoriteMerchantIds: string[];
  favoriteProductIds: string[];
  notificationSettings: NotificationSettings;
  notifications: AppNotification[];
  lastNotifiedAtMs: Record<string, number>;
}

function createInitialState(): PersistedState {
  return {
    merchants: SEED_MERCHANTS,
    categories: SEED_CATEGORIES,
    buyers: SEED_BUYER_ACCOUNTS,
    reports: SEED_REPORTS,
    favoriteMerchantIds: ['bakso-mas-budi', 'warung-bu-tini'],
    favoriteProductIds: ['p-beras-5kg', 'p-bakso-urat'],
    notificationSettings: {
      enabled: true,
      radiusMeters: 300,
      filterMode: 'favorit',
      selectedCategory: 'Makanan',
    },
    notifications: [
      {
        id: 'notif-init-1',
        merchantId: 'bakso-mas-budi',
        merchantName: 'Bakso Mas Budi',
        title: 'Bakso Mas Budi lewat!',
        message: 'Pedagang favoritmu ada 300 m dari kamu di Gerbang Utama UHB.',
        distanceMeters: 300,
        createdAtMs: Date.now() - 20 * 1000,
        read: false,
      },
    ],
    lastNotifiedAtMs: {},
  };
}

function loadSavedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.merchants) || parsed.merchants.length === 0) {
      return createInitialState();
    }
    return {
      ...createInitialState(),
      ...parsed,
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadSavedState());

  // Navigation & Active Role State
  const [role, setRole] = useState<AppRole>('pembeli');
  const [buyerTab, setBuyerTab] = useState<BuyerTab>('beranda');
  const [selectedMerchantDetailId, setSelectedMerchantDetailId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Semua');

  const [merchantTab, setMerchantTab] = useState<MerchantTab>('dashboard');
  const [activeMerchantId, setActiveMerchantId] = useState<string>('bakso-mas-budi');

  const [adminTab, setAdminTab] = useState<AdminTab>('ringkasan');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Buyer Favorites Handlers
  const toggleFavoriteMerchant = (merchantId: string) => {
    setState((prev) => {
      const exists = prev.favoriteMerchantIds.includes(merchantId);
      const nextFavs = exists
        ? prev.favoriteMerchantIds.filter((id) => id !== merchantId)
        : [...prev.favoriteMerchantIds, merchantId];

      const nextMerchants = prev.merchants.map((m) =>
        m.id === merchantId
          ? { ...m, favoritesCount: Math.max(0, m.favoritesCount + (exists ? -1 : 1)) }
          : m
      );

      return {
        ...prev,
        favoriteMerchantIds: nextFavs,
        merchants: nextMerchants,
      };
    });
  };

  const toggleFavoriteProduct = (productId: string) => {
    setState((prev) => {
      const exists = prev.favoriteProductIds.includes(productId);
      return {
        ...prev,
        favoriteProductIds: exists
          ? prev.favoriteProductIds.filter((id) => id !== productId)
          : [...prev.favoriteProductIds, productId],
      };
    });
  };

  // Buyer Notification Radius Simulation
  const handleSimulateMerchantPassing = (
    merchantId: string
  ): { ok: boolean; feedback: string } => {
    const merchant = state.merchants.find((m) => m.id === merchantId);
    if (!merchant) {
      return { ok: false, feedback: 'Pedagang tidak ditemukan.' };
    }

    const nowMs = Date.now();
    const evaluation = evaluateRadiusNotification({
      merchant,
      settings: state.notificationSettings,
      favoriteMerchantIds: state.favoriteMerchantIds,
      favoriteProductIds: state.favoriteProductIds,
      lastNotifiedAtMs: state.lastNotifiedAtMs,
      nowMs,
    });

    if (!evaluation.allowed) {
      if (evaluation.reason === 'disabled') {
        return {
          ok: false,
          feedback: 'Notifikasi sedang dimatikan. Aktifkan dulu di kanan atas.',
        };
      }
      if (evaluation.reason === 'not_operational') {
        return {
          ok: false,
          feedback: `${merchant.name} sedang TUTUP atau belum konfirmasi jualan hari ini.`,
        };
      }
      if (evaluation.reason === 'out_of_radius') {
        return {
          ok: false,
          feedback: `${merchant.name} berada di jarak ${formatDistance(
            merchant.distanceMeters
          )}, di luar radius ${formatDistance(
            state.notificationSettings.radiusMeters
          )}.`,
        };
      }
      if (evaluation.reason === 'filter_mismatch') {
        return {
          ok: false,
          feedback:
            state.notificationSettings.filterMode === 'favorit'
              ? `${merchant.name} belum masuk daftar favoritmu.`
              : `${merchant.name} (${merchant.category}) bukan kategori ${state.notificationSettings.selectedCategory}.`,
        };
      }
      if (evaluation.reason === 'cooldown') {
        return {
          ok: false,
          feedback: `Aturan jeda (cooldown) 60 menit aktif: ${merchant.name} baru bisa mengirim notifikasi lagi dalam ${evaluation.cooldownRemainingMinutes} menit.`,
        };
      }
      return { ok: false, feedback: 'Notifikasi tidak terkirim.' };
    }

    const newNotif: AppNotification = {
      id: `notif-${nowMs}`,
      merchantId: merchant.id,
      merchantName: merchant.name,
      title: evaluation.title ?? `${merchant.name} lewat!`,
      message:
        evaluation.message ??
        `${merchant.name} berada ${formatDistance(merchant.distanceMeters)} dari kamu.`,
      distanceMeters: merchant.distanceMeters,
      createdAtMs: nowMs,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      notifications: [newNotif, ...prev.notifications],
      lastNotifiedAtMs: {
        ...prev.lastNotifiedAtMs,
        [merchant.id]: nowMs,
      },
    }));

    return {
      ok: true,
      feedback: `Notifikasi masuk: "${newNotif.title} ${newNotif.message}" (Jeda 60 menit dimulai).`,
    };
  };

  // Merchant Handlers (Real-time sync to Buyer & Admin)
  const handleToggleOpenToday = (merchantId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) => {
        if (m.id !== merchantId) return m;
        const nextOpen = !(m.isOpenToday === true);
        return {
          ...m,
          isOpenToday: nextOpen,
          pedagangKonekActive: nextOpen ? m.pedagangKonekActive : false,
          konekSessionStartedAt: nextOpen ? m.konekSessionStartedAt : null,
          lastUpdatedSecondsAgo: 0,
        };
      }),
    }));
  };

  const handleStartKonek = (merchantId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              isOpenToday: true,
              pedagangKonekActive: true,
              konekSessionStartedAt: Date.now(),
              lastUpdatedSecondsAgo: 5,
            }
          : m
      ),
    }));
  };

  const handleStopKonek = (merchantId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              pedagangKonekActive: false,
              konekSessionStartedAt: null,
              lastUpdatedSecondsAgo: 0,
            }
          : m
      ),
    }));
  };

  const handleChangeMovementState = (
    merchantId: string,
    movementState: MovementState
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId ? { ...m, movementState } : m
      ),
    }));
  };

  const handleRefreshLocationPing = (merchantId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId ? { ...m, lastUpdatedSecondsAgo: 0 } : m
      ),
    }));
  };

  const handleToggleProductStock = (merchantId: string, productId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) => {
        if (m.id !== merchantId) return m;
        return {
          ...m,
          lastUpdatedSecondsAgo: 0,
          products: m.products.map((p) =>
            p.id === productId
              ? { ...p, stock: p.stock === 'Tersedia' ? 'Habis' : 'Tersedia' }
              : p
          ),
        };
      }),
    }));
  };

  const handleAddProduct = (
    merchantId: string,
    product: Omit<ProductItem, 'id' | 'merchantId'>
  ) => {
    const newProduct: ProductItem = {
      ...product,
      id: `prod-${Date.now()}`,
      merchantId,
    };
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              lastUpdatedSecondsAgo: 0,
              products: [newProduct, ...m.products],
            }
          : m
      ),
    }));
  };

  const handleUpdateProduct = (
    merchantId: string,
    productId: string,
    updates: Partial<ProductItem>
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              products: m.products.map((p) =>
                p.id === productId ? { ...p, ...updates } : p
              ),
            }
          : m
      ),
    }));
  };

  const handleDeleteProduct = (merchantId: string, productId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              products: m.products.filter((p) => p.id !== productId),
            }
          : m
      ),
    }));
  };

  const handleUpdateMerchantLocation = (
    merchantId: string,
    location: MapCoordinate,
    distanceMeters: number
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? {
              ...m,
              location,
              distanceMeters,
              lastUpdatedSecondsAgo: 0,
            }
          : m
      ),
    }));
  };

  const handleActivatePromo = (
    merchantId: string,
    packageName: '7 Hari' | '30 Hari',
    headline: string,
    subtext: string,
    price: number
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) => {
        if (m.id === merchantId) {
          return {
            ...m,
            promo: {
              active: true,
              packageName,
              headline,
              subtext,
              pricePerPeriod: price,
            },
          };
        }
        // Keep one spotlight promo active at a time for clean Beranda showcase
        return {
          ...m,
          promo: { ...m.promo, active: false },
        };
      }),
    }));
  };

  const handleDeactivatePromo = (merchantId: string) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId
          ? { ...m, promo: { ...m.promo, active: false } }
          : m
      ),
    }));
  };

  const handleUpdateMerchantProfile = (
    merchantId: string,
    updates: { name: string; usualHours: string; phone: string; whatsapp: string }
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId ? { ...m, ...updates } : m
      ),
    }));
  };

  // Admin Handlers
  const handleChangeMerchantVerification = (
    merchantId: string,
    verificationStatus: VerificationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === merchantId ? { ...m, verificationStatus } : m
      ),
    }));
  };

  const handleToggleBuyerStatus = (buyerId: string) => {
    setState((prev) => ({
      ...prev,
      buyers: prev.buyers.map((b) =>
        b.id === buyerId
          ? { ...b, status: b.status === 'Aktif' ? 'Ditangguhkan' : 'Aktif' }
          : b
      ),
    }));
  };

  const handleAddCategory = (name: string, description: string) => {
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: `cat-${Date.now()}`,
          name,
          description,
          active: true,
          merchantCount: 0,
        },
      ],
    }));
  };

  const handleToggleCategoryActive = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const handleResolveReport = (reportId: string) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId ? { ...r, status: 'Selesai' } : r
      ),
    }));
  };

  const handleOpenMerchantDetail = (merchantId: string | null) => {
    if (merchantId) {
      setState((prev) => ({
        ...prev,
        merchants: prev.merchants.map((m) =>
          m.id === merchantId ? { ...m, viewsCount: m.viewsCount + 1 } : m
        ),
      }));
    }
    setSelectedMerchantDetailId(merchantId);
  };

  const openMerchantsNow = state.merchants.filter(
    (m) =>
      m.verificationStatus === 'Aktif' && getMerchantStatus(m).isOperational
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F2] text-[#0F172A]">
      {/* Top Role Switcher Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-2.5 sm:px-6 py-1.5 sm:py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-center md:justify-between gap-2">
          <div className="hidden md:flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="w-8 h-8 rounded-xl bg-[#EA580C] text-white font-extrabold text-sm flex items-center justify-center">
              YJ
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
              YukJajan
            </span>
          </div>

          {/* 3-Role Switcher */}
          <div
            className="w-full md:w-auto grid grid-cols-3 md:flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            role="group"
            aria-label="Pilih mode peran aplikasi"
          >
            <button
              type="button"
              onClick={() => setRole('pembeli')}
              aria-pressed={role === 'pembeli'}
              className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-100 ${
                role === 'pembeli'
                  ? 'bg-[#EA580C] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#0F172A]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Mode Pembeli</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('pedagang')}
              aria-pressed={role === 'pedagang'}
              className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-100 ${
                role === 'pedagang'
                  ? 'bg-[#0F172A] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#0F172A]'
              }`}
            >
              <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Mode Pedagang</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('admin')}
              aria-pressed={role === 'admin'}
              className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-100 ${
                role === 'admin'
                  ? 'bg-[#16A34A] text-white shadow-2xs'
                  : 'text-slate-700 hover:text-[#0F172A]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Admin Web</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Role Viewport */}
      {role === 'admin' ? (
        <main className="flex-1">
          <AdminDashboard
            activeTab={adminTab}
            onChangeTab={setAdminTab}
            merchants={state.merchants}
            buyers={state.buyers}
            categories={state.categories}
            reports={state.reports}
            onChangeMerchantVerification={handleChangeMerchantVerification}
            onToggleBuyerStatus={handleToggleBuyerStatus}
            onAddCategory={handleAddCategory}
            onToggleCategoryActive={handleToggleCategoryActive}
            onResolveReport={handleResolveReport}
            onInspectMerchantAsBuyer={(merchantId) => {
              setRole('pembeli');
              setBuyerTab('beranda');
              handleOpenMerchantDetail(merchantId);
            }}
          />
        </main>
      ) : (
        <div className="flex-1 flex items-center justify-center md:py-6 md:px-6">
          <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
            {/* Smartphone Frame on md+, Full Edge-to-Edge on Mobile */}
            <div
              className="w-full h-[calc(100dvh-56px)] md:h-[780px] md:w-[392px] md:rounded-[42px] md:border-[10px] md:border-[#0F172A] md:shadow-2xl bg-[#FDF8F2] overflow-hidden flex flex-col shrink-0 relative"
              data-testid="mobile-prototype-frame"
            >
              {/* Decorative Speaker Notch on Desktop Phone Frame */}
              <div className="hidden md:flex items-center justify-center bg-white pt-2 pb-1 shrink-0">
                <span className="w-20 h-1.5 rounded-full bg-slate-300" />
              </div>

              <div className="flex-1 min-h-0 overflow-hidden">
                {role === 'pembeli' ? (
                  <BuyerApp
                    activeTab={buyerTab}
                    onChangeTab={setBuyerTab}
                    selectedMerchantId={selectedMerchantDetailId}
                    onSelectMerchantId={handleOpenMerchantDetail}
                    merchants={state.merchants}
                    categories={state.categories}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    favoriteMerchantIds={state.favoriteMerchantIds}
                    favoriteProductIds={state.favoriteProductIds}
                    onToggleFavoriteMerchant={toggleFavoriteMerchant}
                    onToggleFavoriteProduct={toggleFavoriteProduct}
                    notificationSettings={state.notificationSettings}
                    onUpdateNotificationSettings={(next) =>
                      setState((prev) => ({ ...prev, notificationSettings: next }))
                    }
                    notifications={state.notifications}
                    lastNotifiedAtMs={state.lastNotifiedAtMs}
                    onSimulateMerchantPassing={handleSimulateMerchantPassing}
                    onResetCooldowns={() =>
                      setState((prev) => ({ ...prev, lastNotifiedAtMs: {} }))
                    }
                    onMarkAllRead={() =>
                      setState((prev) => ({
                        ...prev,
                        notifications: prev.notifications.map((n) => ({
                          ...n,
                          read: true,
                        })),
                      }))
                    }
                    onSwitchToMerchantMode={() => setRole('pedagang')}
                    onResetDemoData={() => setState(createInitialState())}
                  />
                ) : (
                  <MerchantApp
                    activeTab={merchantTab}
                    onChangeTab={setMerchantTab}
                    merchants={state.merchants}
                    activeMerchantId={activeMerchantId}
                    onSelectActiveMerchantId={setActiveMerchantId}
                    categories={state.categories}
                    onToggleOpenToday={handleToggleOpenToday}
                    onStartKonek={handleStartKonek}
                    onStopKonek={handleStopKonek}
                    onChangeMovementState={handleChangeMovementState}
                    onRefreshLocationPing={handleRefreshLocationPing}
                    onToggleProductStock={handleToggleProductStock}
                    onAddProduct={handleAddProduct}
                    onUpdateProduct={handleUpdateProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdateMerchantLocation={handleUpdateMerchantLocation}
                    onActivatePromo={handleActivatePromo}
                    onDeactivatePromo={handleDeactivatePromo}
                    onUpdateMerchantProfile={handleUpdateMerchantProfile}
                    onSwitchToBuyerMode={(focusMerchantId) => {
                      setRole('pembeli');
                      setBuyerTab('beranda');
                      if (focusMerchantId) {
                        handleOpenMerchantDetail(focusMerchantId);
                      }
                    }}
                  />
                )}
              </div>
            </div>

            {/* Desktop Context & Live Sync Panel (visible on lg+ screens alongside the smartphone frame) */}
            <aside className="hidden lg:flex flex-col w-full max-w-md space-y-4 pt-2">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Prototipe Interaktif YukJajan
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Tersinkronisasi</span>
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Semua perubahan status buka/tutup, Pedagang Konek, stok produk, dan verifikasi admin langsung memengaruhi tampilan antar peran secara seketika.
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-[#FDF8F2] border border-orange-200">
                    <span className="text-xs font-medium text-slate-600 block">
                      Pedagang Aktif & Buka
                    </span>
                    <span className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums">
                      {openMerchantsNow}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FDF8F2] border border-orange-200">
                    <span className="text-xs font-medium text-slate-600 block">
                      Area Uji Purwokerto
                    </span>
                    <span className="text-sm font-extrabold text-[#0F172A] block mt-1">
                      Kampus 2 UHB
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Status Pedagang Sekitar Saat Ini
                </h3>
                <div className="divide-y divide-slate-100">
                  {state.merchants.slice(0, 6).map((m) => (
                    <div
                      key={m.id}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F172A] truncate">
                          {m.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {m.type} · {formatDistance(m.distanceMeters)}
                        </p>
                      </div>
                      <StatusBadge merchant={m} compact />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Uji Alur Lintas Peran Cepat
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('pedagang');
                      setActiveMerchantId('bakso-mas-budi');
                      setMerchantTab('dashboard');
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-left text-xs font-bold text-[#0F172A] hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>1. Uji Pedagang Konek (Bakso Mas Budi)</span>
                    <Store className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('pembeli');
                      setBuyerTab('peta');
                      handleOpenMerchantDetail(null);
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-left text-xs font-bold text-[#0F172A] hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>2. Cek Peta Kampus 2 UHB (Mode Pembeli)</span>
                    <Smartphone className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('admin');
                      setAdminTab('pengguna');
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-left text-xs font-bold text-[#0F172A] hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>3. Verifikasi Pedagang di Admin Web</span>
                    <UserCheck className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
