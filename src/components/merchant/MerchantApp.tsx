import {
  LayoutDashboard,
  Megaphone,
  Package,
  Radio,
  User,
} from 'lucide-react';
import type {
  CategoryRecord,
  MapCoordinate,
  Merchant,
  MerchantTab,
  MovementState,
  ProductItem,
} from '../../types/yukjajan';
import { MerchantDashboardView } from './MerchantDashboardView';
import { MerchantProductsView } from './MerchantProductsView';
import { MerchantJualanView } from './MerchantJualanView';
import { MerchantPromoView } from './MerchantPromoView';
import { MerchantAccountView } from './MerchantAccountView';

interface MerchantAppProps {
  activeTab: MerchantTab;
  onChangeTab: (tab: MerchantTab) => void;
  merchants: Merchant[];
  activeMerchantId: string;
  onSelectActiveMerchantId: (id: string) => void;
  categories: CategoryRecord[];
  onToggleOpenToday: (merchantId: string) => void;
  onStartKonek: (merchantId: string) => void;
  onStopKonek: (merchantId: string) => void;
  onChangeMovementState: (merchantId: string, state: MovementState) => void;
  onRefreshLocationPing: (merchantId: string) => void;
  onSimulateSignalDrop: (merchantId: string) => void;
  onToggleProductStock: (merchantId: string, productId: string) => void;
  onAddProduct: (
    merchantId: string,
    product: Omit<ProductItem, 'id' | 'merchantId'>
  ) => void;
  onUpdateProduct: (
    merchantId: string,
    productId: string,
    updates: Partial<ProductItem>
  ) => void;
  onDeleteProduct: (merchantId: string, productId: string) => void;
  onUpdateMerchantLocation: (
    merchantId: string,
    location: MapCoordinate,
    distanceMeters: number
  ) => void;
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
  onUpdateMerchantProfile: (
    merchantId: string,
    updates: { name: string; usualHours: string; phone: string; whatsapp: string }
  ) => void;
  onSwitchToBuyerMode: (focusMerchantId?: string) => void;
}

export function MerchantApp({
  activeTab,
  onChangeTab,
  merchants,
  activeMerchantId,
  onSelectActiveMerchantId,
  categories,
  onToggleOpenToday,
  onStartKonek,
  onStopKonek,
  onChangeMovementState,
  onRefreshLocationPing,
  onSimulateSignalDrop,
  onToggleProductStock,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateMerchantLocation,
  onRequestPromoPayment,
  onSubmitPromoProof,
  onDeactivatePromo,
  onUpdateMerchantProfile,
  onSwitchToBuyerMode,
}: MerchantAppProps) {
  const merchant =
    merchants.find((m) => m.id === activeMerchantId) ?? merchants[0];

  const navItems: Array<{
    id: MerchantTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'produk', label: 'Produk', icon: Package },
    { id: 'jualan', label: 'Jualan', icon: Radio },
    { id: 'promosi', label: 'Promosi', icon: Megaphone },
    { id: 'akun', label: 'Akun', icon: User },
  ];

  return (
    <div className="flex flex-col h-full bg-[#FDF8F2]">
      {/* Merchant App Top Header with Account Switcher for Testing */}
      <header className="px-4 py-2.5 bg-white border-b border-slate-200 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src="/assets/aistudio/watermarked_img_1716999847086409175_ff747080.jpg"
              alt="Logo YukJajan"
              className="w-8 h-8 rounded-xl object-cover shrink-0 shadow-2xs"
            />
            <div>
              <span className="text-sm font-extrabold text-[#0F172A] block leading-none">
                Mode Pedagang
              </span>
              <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
                Kelola lapak & lokasi
              </span>
            </div>
          </div>

          <select
            aria-label="Pilih akun pedagang yang dikelola"
            value={merchant.id}
            onChange={(e) => onSelectActiveMerchantId(e.target.value)}
            className="max-w-[165px] min-h-[38px] px-2.5 py-1 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-[#0F172A] truncate"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.type})
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Scrollable Body */}
      <main className="flex-1 overflow-y-auto px-4 pt-4">
        {activeTab === 'dashboard' ? (
          <MerchantDashboardView
            merchant={merchant}
            onToggleOpenToday={onToggleOpenToday}
            onStartKonek={onStartKonek}
            onStopKonek={onStopKonek}
            onChangeMovementState={onChangeMovementState}
            onRefreshLocationPing={onRefreshLocationPing}
            onSimulateSignalDrop={onSimulateSignalDrop}
            onToggleProductStock={onToggleProductStock}
            onGoToPromo={() => onChangeTab('promosi')}
          />
        ) : activeTab === 'produk' ? (
          <MerchantProductsView
            merchant={merchant}
            categories={categories}
            onToggleProductStock={onToggleProductStock}
            onAddProduct={onAddProduct}
            onUpdateProduct={onUpdateProduct}
            onDeleteProduct={onDeleteProduct}
          />
        ) : activeTab === 'jualan' ? (
          <MerchantJualanView
            merchant={merchant}
            onUpdateMerchantLocation={onUpdateMerchantLocation}
            onPreviewInBuyerMode={(id) => onSwitchToBuyerMode(id)}
          />
        ) : activeTab === 'promosi' ? (
          <MerchantPromoView
            merchant={merchant}
            onRequestPromoPayment={onRequestPromoPayment}
            onSubmitPromoProof={onSubmitPromoProof}
            onDeactivatePromo={onDeactivatePromo}
          />
        ) : (
          <MerchantAccountView
            key={merchant.id}
            merchant={merchant}
            onUpdateMerchantProfile={onUpdateMerchantProfile}
            onSwitchToBuyerMode={() => onSwitchToBuyerMode()}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation (5 items: Dashboard, Produk, Jualan, Promosi, Akun) */}
      <nav
        aria-label="Navigasi Pedagang"
        className="grid grid-cols-5 bg-white border-t border-slate-200 px-1 py-1 shrink-0"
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
              className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#EA580C] bg-orange-50/70'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
