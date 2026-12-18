import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FolderTree,
  ImageOff,
  LayoutGrid,
  Megaphone,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Store,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminReportRecord,
  AdminTab,
  BuyerAccountRecord,
  CategoryRecord,
  Merchant,
  StockStatus,
  VerificationStatus,
} from '../../types/yukjajan';
import {
  formatDistance,
  formatRupiah,
  getMerchantStatus,
  getPromoRemainingLabel,
} from '../../utils/yukjajanLogic';
import { StatusBadge, VisualThumbnail } from '../StatusBadge';

interface AdminDashboardProps {
  activeTab: AdminTab;
  onChangeTab: (tab: AdminTab) => void;
  merchants: Merchant[];
  buyers: BuyerAccountRecord[];
  categories: CategoryRecord[];
  reports: AdminReportRecord[];
  onChangeMerchantVerification: (
    merchantId: string,
    status: VerificationStatus
  ) => void;
  onToggleBuyerStatus: (buyerId: string) => void;
  onAddCategory: (name: string, description: string) => void;
  onToggleCategoryActive: (categoryId: string) => void;
  onToggleProductStock: (merchantId: string, productId: string) => void;
  onRemoveProductImage: (merchantId: string, productId: string) => void;
  onActivatePromo: (
    merchantId: string,
    packageName: '7 Hari' | '30 Hari',
    headline: string,
    subtext: string,
    price: number
  ) => void;
  onApprovePromo: (merchantId: string) => void;
  onRejectPromo: (merchantId: string, reason?: string) => void;
  onDeactivatePromo: (merchantId: string) => void;
  onResolveReport: (reportId: string) => void;
  onInspectMerchantAsBuyer: (merchantId: string) => void;
}

export function AdminDashboard({
  activeTab,
  onChangeTab,
  merchants,
  buyers,
  categories,
  reports,
  onChangeMerchantVerification,
  onToggleBuyerStatus,
  onAddCategory,
  onToggleCategoryActive,
  onToggleProductStock,
  onRemoveProductImage,
  onActivatePromo,
  onApprovePromo,
  onRejectPromo,
  onDeactivatePromo,
  onResolveReport,
  onInspectMerchantAsBuyer,
}: AdminDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | VerificationStatus>('Semua');
  const [productStockFilter, setProductStockFilter] = useState<'Semua' | StockStatus>('Semua');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState<string | null>(null);
  const [previewProof, setPreviewProof] = useState<{
    merchantName: string;
    imageUrl: string;
    packageName: string;
  } | null>(null);

  const openMerchantsCount = merchants.filter(
    (m) =>
      m.verificationStatus === 'Aktif' && getMerchantStatus(m).isOperational
  ).length;
  const pendingVerificationCount = merchants.filter(
    (m) => m.verificationStatus === 'Menunggu'
  ).length;
  const pendingPromoMerchants = merchants.filter(
    (m) => m.promo.status === 'Diverifikasi Admin'
  );
  const newReportsCount = reports.filter((r) => r.status === 'Baru').length;
  const activePromoMerchant =
    merchants.find((m) => m.promo.active && m.promo.status === 'Aktif') ?? null;

  const filteredMerchants = merchants.filter((m) => {
    if (statusFilter !== 'Semua' && m.verificationStatus !== statusFilter) {
      return false;
    }
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.ownerName.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  });

  const filteredBuyers = buyers.filter((b) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      b.name.toLowerCase().includes(q) || b.area.toLowerCase().includes(q)
    );
  });

  const allProducts = merchants.flatMap((m) =>
    m.products.map((p) => ({
      ...p,
      merchantName: m.name,
      merchantType: m.type,
    }))
  );

  const filteredProducts = allProducts.filter((p) => {
    if (productStockFilter !== 'Semua' && p.stock !== productStockFilter) {
      return false;
    }
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.merchantName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError('Nama kategori tidak boleh kosong.');
      return;
    }
    if (
      categories.some(
        (c) => c.name.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setCatError('Kategori ini sudah ada.');
      return;
    }
    onAddCategory(
      trimmed,
      newCatDesc.trim() || 'Kategori produk pedagang lokal Purwokerto'
    );
    setNewCatName('');
    setNewCatDesc('');
    setCatError(null);
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
  }> = [
    { id: 'ringkasan', label: 'Ringkasan', icon: LayoutGrid },
    { id: 'pengguna', label: 'Pengguna', icon: Users },
    {
      id: 'pedagang',
      label: 'Pedagang',
      icon: Store,
      badge: pendingVerificationCount,
    },
    { id: 'kategori', label: 'Kategori', icon: FolderTree },
    { id: 'produk', label: 'Produk', icon: Package },
    {
      id: 'iklan',
      label: 'Iklan',
      icon: Megaphone,
      badge: pendingPromoMerchants.length,
    },
    { id: 'laporan', label: 'Laporan', icon: AlertCircle, badge: newReportsCount },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Navigation (7 Menu P0-P1) */}
        <aside className="w-full lg:w-64 bg-white border border-slate-200 rounded-2xl p-3 shrink-0 space-y-3">
          <div className="px-3 py-2 border-b border-slate-100">
            <span className="text-sm font-extrabold text-[#0F172A] block">
              admin.yukjajan
            </span>
            <span className="text-xs text-slate-500">
              Pilot Project Purwokerto
            </span>
          </div>

          <nav
            aria-label="Navigasi Admin Web"
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums font-bold ${
                        isActive
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-orange-100 text-[#EA580C]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Pilot Project Metrics Strip */}
          <section
            aria-label="Ringkasan metrik pilot Purwokerto"
            className="grid grid-cols-2 md:grid-cols-4 gap-3"
          >
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <span className="text-xs font-semibold text-slate-600 block">
                Pedagang Pilot
              </span>
              <p className="text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums mt-1">
                30
              </p>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                {pendingVerificationCount} menunggu verifikasi
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <span className="text-xs font-semibold text-slate-600 block">
                Pembeli Terdaftar
              </span>
              <p className="text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums mt-1">
                100
              </p>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Area UHB Kampus 2
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <span className="text-xs font-semibold text-slate-600 block">
                Pedagang Sedang Buka
              </span>
              <p
                className="text-2xl font-extrabold text-[#16A34A] font-mono tabular-nums mt-1"
                data-testid="admin-open-merchants-count"
              >
                {openMerchantsCount}
              </p>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Dari {merchants.length} sampel aktif
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <span className="text-xs font-semibold text-slate-600 block">
                Laporan Baru
              </span>
              <p className="text-2xl font-extrabold text-[#EA580C] font-mono tabular-nums mt-1">
                {newReportsCount}
              </p>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Perlu tindak lanjut
              </span>
            </div>
          </section>

          {/* Tab 1: Ringkasan */}
          {activeTab === 'ringkasan' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Status Pedagang Lapangan Saat Ini
                  </h2>
                  <button
                    type="button"
                    onClick={() => onChangeTab('pedagang')}
                    className="text-xs font-bold text-[#EA580C] hover:underline whitespace-nowrap"
                  >
                    Kelola Semua
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {merchants.map((m) => (
                    <div
                      key={m.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">
                          {m.name}
                        </p>
                        <p className="text-xs text-slate-600">
                          {m.type} · {m.category} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatDistance(m.distanceMeters)}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge merchant={m} compact />
                        <button
                          type="button"
                          onClick={() => onInspectMerchantAsBuyer(m.id)}
                          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Pratinjau
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Antrean Verifikasi & Promo Lokal
                  </h2>
                  <button
                    type="button"
                    onClick={() => onChangeTab('iklan')}
                    className="text-xs font-bold text-[#EA580C] hover:underline whitespace-nowrap"
                  >
                    Kelola Iklan
                  </button>
                </div>

                {pendingVerificationCount > 0 ? (
                  <div className="space-y-2.5">
                    {merchants
                      .filter((m) => m.verificationStatus === 'Menunggu')
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0F172A] truncate">
                              {m.name}
                            </p>
                            <p className="text-xs text-slate-700">
                              {m.ownerName} · {m.type} ({m.category})
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeMerchantVerification(m.id, 'Aktif')
                            }
                            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#16A34A] text-white text-xs font-bold whitespace-nowrap shrink-0"
                          >
                            Verifikasi Aktif
                          </button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#16A34A] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Semua pendaftar pedagang sudah terverifikasi.</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <h3 className="text-xs font-bold text-slate-600">
                    Sebaran Kategori Aktif
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                      >
                        <span className="text-xs font-bold text-[#0F172A]">
                          {cat.name}
                        </span>
                        <span className="text-xs font-mono tabular-nums font-bold text-slate-600">
                          {cat.merchantCount} UMKM
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Tab 2: Pengguna (Pembeli) */}
          {activeTab === 'pengguna' && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Pengelolaan Akun Pembeli
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pantau akun pembeli terdaftar sekitar Kampus 2 UHB Purwokerto.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl font-mono tabular-nums">
                  {buyers.length} sampel pembeli
                </span>
              </div>

              <div className="relative">
                <label htmlFor="admin-buyer-search" className="sr-only">
                  Cari pembeli
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-buyer-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama pembeli atau area..."
                  className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                      <th className="py-2.5 pr-4">Nama Pembeli</th>
                      <th className="py-2.5 px-3">Area</th>
                      <th className="py-2.5 px-3">Favorit</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 pl-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredBuyers.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <div className="font-bold text-[#0F172A]">{b.name}</div>
                          <div className="text-slate-500">Bergabung {b.joinedLabel}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-700">{b.area}</td>
                        <td className="py-3 px-3 font-mono tabular-nums font-bold text-[#0F172A]">
                          {b.favoritesCount}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              b.status === 'Aktif'
                                ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                                : 'bg-red-50 text-[#DC2626] border border-red-200'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => onToggleBuyerStatus(b.id)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
                          >
                            {b.status === 'Aktif' ? 'Tangguhkan' : 'Aktifkan'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Tab 3: Pedagang (Verifikasi & Status) */}
          {activeTab === 'pedagang' && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Verifikasi & Status Pedagang
                </h2>
                <p className="text-xs text-slate-600">
                  Setujui pendaftar pedagang baru atau tangguhkan lapak yang bermasalah.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <label htmlFor="admin-merchant-search" className="sr-only">
                    Cari pedagang
                  </label>
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-merchant-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama usaha, pemilik, atau kategori..."
                    className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
                  />
                </div>

                <select
                  aria-label="Filter status verifikasi pedagang"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'Semua' | VerificationStatus)
                  }
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F172A]"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Menunggu">Menunggu</option>
                  <option value="Ditangguhkan">Ditangguhkan</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                      <th className="py-2.5 pr-4">Usaha & Pemilik</th>
                      <th className="py-2.5 px-3">Jenis</th>
                      <th className="py-2.5 px-3">Status Buka</th>
                      <th className="py-2.5 px-3">Verifikasi</th>
                      <th className="py-2.5 pl-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredMerchants.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <div className="font-bold text-[#0F172A]">{m.name}</div>
                          <div className="text-slate-500">
                            {m.ownerName} · {m.category}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                          {m.type}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge merchant={m} compact />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              m.verificationStatus === 'Aktif'
                                ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                                : m.verificationStatus === 'Menunggu'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-red-50 text-[#DC2626] border border-red-200'
                            }`}
                          >
                            {m.verificationStatus}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onInspectMerchantAsBuyer(m.id)}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
                            >
                              Pratinjau
                            </button>
                            {m.verificationStatus !== 'Aktif' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeMerchantVerification(m.id, 'Aktif')
                                }
                                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-bold"
                              >
                                Aktifkan
                              </button>
                            )}
                            {m.verificationStatus !== 'Ditangguhkan' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeMerchantVerification(
                                    m.id,
                                    'Ditangguhkan'
                                  )
                                }
                                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-bold"
                              >
                                Tangguhkan
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Tab 4: Kategori */}
          {activeTab === 'kategori' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Kategori Produk YukJajan
                  </h2>
                  <p className="text-xs text-slate-600">
                    Kategori aktif langsung muncul sebagai tombol filter di Mode Pembeli.
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                          <span className="text-sm font-bold text-[#0F172A]">
                            {cat.name}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            · {cat.merchantCount} pedagang
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{cat.description}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleCategoryActive(cat.id)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
                          cat.active
                            ? 'bg-emerald-50 border-emerald-300 text-[#16A34A]'
                            : 'bg-slate-100 border-slate-300 text-slate-600'
                        }`}
                      >
                        {cat.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Tambah Kategori Baru
                </h3>
                <form onSubmit={handleAddCategorySubmit} className="space-y-3" noValidate>
                  {catError && (
                    <p role="alert" className="text-xs font-bold text-[#DC2626] bg-red-50 p-2.5 rounded-xl border border-red-200">
                      {catError}
                    </p>
                  )}
                  <div className="space-y-1">
                    <label htmlFor="new-cat-name" className="text-xs font-bold text-slate-700 block">
                      Nama Kategori
                    </label>
                    <input
                      id="new-cat-name"
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Contoh: Apotek / Kesehatan"
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="new-cat-desc" className="text-xs font-bold text-slate-700 block">
                      Keterangan Singkat
                    </label>
                    <input
                      id="new-cat-desc"
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Contoh: Obat harian, vitamin, P3K"
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Simpan Kategori</span>
                  </button>
                </form>
              </section>
            </div>
          )}

          {/* Tab 5: Produk */}
          {activeTab === 'produk' && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Katalog Produk Lintas Pedagang
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pantau daftar dagangan, kewajaran harga, dan ketersediaan stok seluruh UMKM.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl font-mono tabular-nums">
                  {allProducts.length} produk tercatat
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <label htmlFor="admin-product-search" className="sr-only">
                    Cari produk
                  </label>
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-product-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama produk atau pedagang..."
                    className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0F172A]"
                  />
                </div>

                <select
                  aria-label="Filter stok produk"
                  value={productStockFilter}
                  onChange={(e) =>
                    setProductStockFilter(e.target.value as 'Semua' | StockStatus)
                  }
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F172A]"
                >
                  <option value="Semua">Semua Stok</option>
                  <option value="Tersedia">Tersedia</option>
                  <option value="Habis">Habis</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                      <th className="py-2.5 pr-4">Produk</th>
                      <th className="py-2.5 px-3">Pedagang</th>
                      <th className="py-2.5 px-3">Harga</th>
                      <th className="py-2.5 px-3">Stok</th>
                      <th className="py-2.5 pl-3 text-right">Moderasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredProducts.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <VisualThumbnail
                              src={item.imageUrl}
                              alt={item.name}
                              category={item.category}
                              className="w-10 h-10 rounded-lg border border-slate-200"
                            />
                            <div>
                              <div className="font-bold text-[#0F172A]">{item.name}</div>
                              <div className="text-slate-500">{item.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-slate-700">{item.merchantName}</div>
                          <div className="text-[11px] text-slate-500">{item.merchantType}</div>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums font-bold text-[#0F172A] whitespace-nowrap">
                          {formatRupiah(item.price)} / {item.unit}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              item.stock === 'Tersedia'
                                ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                                : 'bg-red-50 text-[#DC2626] border border-red-200'
                            }`}
                          >
                            {item.stock}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleProductStock(item.merchantId, item.id)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
                            >
                              Ubah Stok
                            </button>
                            {item.imageUrl ? (
                              <button
                                type="button"
                                onClick={() => onRemoveProductImage(item.merchantId, item.id)}
                                data-testid={`remove-photo-${item.id}`}
                                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-[#DC2626] hover:bg-red-100 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <ImageOff className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Hapus/Turunkan Foto</span>
                              </button>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[11px] font-semibold">
                                Foto diturunkan
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Tab 6: Iklan & Promosi Lokal */}
          {activeTab === 'iklan' && (
            <div className="space-y-6">
              {/* Verifikasi Bukti Transfer Promo */}
              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A]">
                      Verifikasi Bukti Transfer Promo Lokal
                    </h2>
                    <p className="text-xs text-slate-600">
                      Periksa pratinjau bukti transfer sebelum mengaktifkan banner promo 7/30 hari.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono tabular-nums font-bold">
                    {pendingPromoMerchants.length} menunggu
                  </span>
                </div>

                {pendingPromoMerchants.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#16A34A] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tidak ada bukti transfer promo yang menunggu verifikasi.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingPromoMerchants.map((m) => (
                      <div
                        key={m.id}
                        data-testid={`admin-promo-pending-${m.id}`}
                        className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {m.promo.proofImageUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewProof({
                                  merchantName: m.name,
                                  imageUrl: m.promo.proofImageUrl!,
                                  packageName: m.promo.packageName || '7 Hari',
                                })
                              }
                              className="relative group shrink-0 rounded-xl overflow-hidden border border-slate-300 bg-white w-28 h-20"
                              aria-label={`Perbesar bukti transfer ${m.name}`}
                            >
                              <img
                                src={m.promo.proofImageUrl}
                                alt={`Bukti transfer ${m.name}`}
                                className="w-full h-full object-contain p-1"
                              />
                              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold inline-flex items-center gap-0.5">
                                <Eye className="w-3 h-3" aria-hidden="true" />
                                <span>Pratinjau</span>
                              </span>
                            </button>
                          ) : null}

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-[#0F172A]">
                                {m.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                                Paket {m.promo.packageName || '7 Hari'} ·{' '}
                                {formatRupiah(m.promo.pricePerPeriod ?? 15000)}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-800 truncate">
                              {m.promo.headline}
                            </p>
                            <p className="text-xs text-slate-600">{m.promo.subtext}</p>
                            {m.promo.proofSizeInfo && (
                              <p className="text-[11px] font-mono tabular-nums text-slate-500">
                                Lampiran terkompresi: {m.promo.proofSizeInfo}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onApprovePromo(m.id)}
                            data-testid={`approve-promo-${m.id}`}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Verifikasi & Aktifkan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRejectPromo(
                                m.id,
                                'Bukti transfer kurang jelas atau nominal tidak sesuai.'
                              )
                            }
                            data-testid={`reject-promo-${m.id}`}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-300 bg-white text-[#DC2626] hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A]">
                      Slot Banner Promo Beranda Pembeli
                    </h2>
                    <p className="text-xs text-slate-600">
                      Monetisasi paket promosi lokal berbayar (7 Hari Rp 15.000 / 30 Hari Rp 45.000).
                    </p>
                  </div>
                  {activePromoMerchant && (
                    <button
                      type="button"
                      onClick={() => onDeactivatePromo(activePromoMerchant.id)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-bold shrink-0"
                    >
                      Nonaktifkan Banner Aktif
                    </button>
                  )}
                </div>

                {activePromoMerchant ? (
                  <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-bold text-[#EA580C] uppercase tracking-wide block">
                        Sedang Tayang · Paket {activePromoMerchant.promo.packageName} ·{' '}
                        {getPromoRemainingLabel(activePromoMerchant.promo.expiresAtMs)}
                      </span>
                      <p className="text-sm font-extrabold text-[#0F172A]">
                        {activePromoMerchant.promo.headline}
                      </p>
                      <p className="text-xs text-slate-700">
                        {activePromoMerchant.promo.subtext}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-xs text-slate-600 block">Klik Promo</span>
                      <span className="text-lg font-extrabold font-mono tabular-nums text-[#0F172A]">
                        {activePromoMerchant.promoClicksCount}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600">
                    Belum ada banner promo aktif di Beranda Pembeli. Setujui bukti transfer di atas atau pilih pedagang di bawah.
                  </div>
                )}
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Daftar Pedagang & Pengaturan Paket Promosi
                </h3>
                <div className="divide-y divide-slate-100">
                  {merchants.map((m) => (
                    <div
                      key={m.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#0F172A] truncate">
                            {m.name}
                          </p>
                          {m.promo.status !== 'Nonaktif' && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                m.promo.active && m.promo.status === 'Aktif'
                                  ? 'bg-orange-100 text-[#EA580C]'
                                  : m.promo.status === 'Diverifikasi Admin'
                                    ? 'bg-amber-100 text-amber-900'
                                    : m.promo.status === 'Ditolak'
                                      ? 'bg-red-100 text-[#DC2626]'
                                      : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {m.promo.status}
                              {m.promo.packageName ? ` (${m.promo.packageName})` : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {m.type} · {m.category} ·{' '}
                          <span className="font-mono tabular-nums">
                            {m.viewsCount} dilihat · {m.waClicksCount} klik WA
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onActivatePromo(
                              m.id,
                              '7 Hari',
                              `Promo Spesial: ${m.name}`,
                              'Datang langsung atau hubungi WhatsApp untuk cek stok hari ini!',
                              15000
                            )
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-orange-300 bg-orange-50 text-[#EA580C] hover:bg-orange-100 text-xs font-bold"
                        >
                          Tayangkan 7 Hari
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onActivatePromo(
                              m.id,
                              '30 Hari',
                              `Promo Spesial: ${m.name}`,
                              'Promo lokal 30 hari — cek stok dan lokasi langsung hari ini!',
                              45000
                            )
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0F172A] text-white hover:bg-slate-800 text-xs font-bold"
                        >
                          30 Hari
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab 7: Laporan */}
          {activeTab === 'laporan' && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Laporan & Tindak Lanjut
                </h2>
                <p className="text-xs text-slate-600">
                  Masukan dari pembeli sekitar untuk menjaga keakuratan informasi lapak.
                </p>
              </div>

              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            rep.status === 'Baru'
                              ? 'bg-orange-100 text-[#EA580C]'
                              : 'bg-emerald-50 text-[#16A34A]'
                          }`}
                        >
                          {rep.status}
                        </span>
                        <span className="text-xs font-bold text-[#0F172A]">
                          {rep.targetName}
                        </span>
                        <span className="text-xs text-slate-500">· {rep.timeLabel}</span>
                      </div>
                      <p className="text-xs text-slate-700">{rep.reason}</p>
                      <p className="text-[11px] text-slate-500">
                        Pelapor: {rep.reporterName}
                      </p>
                    </div>

                    {rep.status === 'Baru' ? (
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id)}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Tandai Selesai</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-[#16A34A]">
                        Sudah ditangani
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Modal Pratinjau Bukti Transfer */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau bukti transfer"
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Bukti Transfer — {previewProof.merchantName}
                </h3>
                <p className="text-xs text-slate-600">
                  Paket {previewProof.packageName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Tutup pratinjau"
                className="min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4 bg-slate-50">
              <img
                src={previewProof.imageUrl}
                alt={`Bukti transfer ${previewProof.merchantName}`}
                className="w-full max-h-[60dvh] object-contain rounded-xl border border-slate-200 bg-white p-2"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

