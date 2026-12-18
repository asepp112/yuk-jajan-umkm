import { useState } from 'react';
import { Bell, Heart, Home, Map, User } from 'lucide-react';
import type {
  AppNotification,
  BuyerPreferences,
  BuyerRadiusFilter,
  BuyerTab,
  CategoryFilter,
  CategoryRecord,
  Merchant,
  NotificationSettings,
} from '../../types/yukjajan';
import { BuyerHomeView } from './BuyerHomeView';
import { BuyerMapView } from './BuyerMapView';
import { BuyerMerchantDetail } from './BuyerMerchantDetail';
import { BuyerFavoritesView } from './BuyerFavoritesView';
import { BuyerNotificationsView } from './BuyerNotificationsView';
import { BuyerAccountView } from './BuyerAccountView';

interface BuyerAppProps {
  activeTab: BuyerTab;
  onChangeTab: (tab: BuyerTab) => void;
  selectedMerchantId: string | null;
  onSelectMerchantId: (id: string | null) => void;
  merchants: Merchant[];
  categories: CategoryRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  selectedRadius: BuyerRadiusFilter;
  onSelectRadius: (radius: BuyerRadiusFilter) => void;
  favoriteMerchantIds: string[];
  favoriteProductIds: string[];
  onToggleFavoriteMerchant: (merchantId: string) => void;
  onToggleFavoriteProduct: (productId: string) => void;
  buyerPreferences: BuyerPreferences;
  onUpdateBuyerPreferences: (next: BuyerPreferences) => void;
  onTrackWhatsAppClick: (merchantId: string) => void;
  notificationSettings: NotificationSettings;
  onUpdateNotificationSettings: (next: NotificationSettings) => void;
  notifications: AppNotification[];
  lastNotifiedAtMs: Record<string, number>;
  onSimulateMerchantPassing: (merchantId: string) => {
    ok: boolean;
    feedback: string;
  };
  onResetCooldowns: () => void;
  onMarkAllRead: () => void;
  onSwitchToMerchantMode: () => void;
  onResetDemoData: () => void;
}

export function BuyerApp({
  activeTab,
  onChangeTab,
  selectedMerchantId,
  onSelectMerchantId,
  merchants,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedRadius,
  onSelectRadius,
  favoriteMerchantIds,
  favoriteProductIds,
  onToggleFavoriteMerchant,
  onToggleFavoriteProduct,
  buyerPreferences,
  onUpdateBuyerPreferences,
  onTrackWhatsAppClick,
  notificationSettings,
  onUpdateNotificationSettings,
  notifications,
  lastNotifiedAtMs,
  onSimulateMerchantPassing,
  onResetCooldowns,
  onMarkAllRead,
  onSwitchToMerchantMode,
  onResetDemoData,
}: BuyerAppProps) {
  const [mapFocusMerchantId, setMapFocusMerchantId] = useState<string | null>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const selectedMerchant = selectedMerchantId
    ? merchants.find((m) => m.id === selectedMerchantId) ?? null
    : null;

  const navItems: Array<{
    id: BuyerTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'peta', label: 'Peta', icon: Map },
    { id: 'favorit', label: 'Favorit', icon: Heart },
    { id: 'notif', label: 'Notif', icon: Bell, badge: unreadCount },
    { id: 'akun', label: 'Akun', icon: User },
  ];

  const handleOpenDetail = (merchantId: string) => {
    onSelectMerchantId(merchantId);
  };

  const handleNavigateToMap = (merchantId: string) => {
    setMapFocusMerchantId(merchantId);
    onSelectMerchantId(null);
    onChangeTab('peta');
  };

  return (
    <div className="flex flex-col h-full bg-[#FDF8F2]">
      {/* Mobile Header */}
      <header className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/assets/aistudio/watermarked_img_1716999847086409175_ff747080.jpg"
            alt="Logo YukJajan"
            className="w-8 h-8 rounded-xl object-cover shrink-0 shadow-2xs"
          />
          <div className="min-w-0">
            <span className="text-base font-extrabold text-[#0F172A] block leading-none">
              YukJajan
            </span>
            <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
              Cek Dulu, Baru Jajan!
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onSelectMerchantId(null);
            onChangeTab('notif');
          }}
          aria-label={`Lihat notifikasi (${unreadCount} belum dibaca)`}
          className="relative min-w-[44px] min-h-[44px] rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center font-mono tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      {/* Scrollable Main Content */}
      <main className="flex-1 overflow-y-auto px-4 pt-4">
        {selectedMerchant ? (
          <BuyerMerchantDetail
            merchant={selectedMerchant}
            allMerchants={merchants}
            favoriteMerchantIds={favoriteMerchantIds}
            favoriteProductIds={favoriteProductIds}
            onToggleFavoriteMerchant={onToggleFavoriteMerchant}
            onToggleFavoriteProduct={onToggleFavoriteProduct}
            onNavigateToMap={handleNavigateToMap}
            onSelectMerchantDetail={handleOpenDetail}
            onTrackWhatsAppClick={onTrackWhatsAppClick}
            onBack={() => onSelectMerchantId(null)}
          />
        ) : activeTab === 'beranda' ? (
          <BuyerHomeView
            merchants={merchants}
            categories={categories}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            selectedCategory={selectedCategory}
            onSelectCategory={onSelectCategory}
            selectedRadius={selectedRadius}
            onSelectRadius={onSelectRadius}
            favoriteMerchantIds={favoriteMerchantIds}
            onToggleFavoriteMerchant={onToggleFavoriteMerchant}
            onOpenMerchantDetail={handleOpenDetail}
          />
        ) : activeTab === 'peta' ? (
          <BuyerMapView
            merchants={merchants}
            initialSelectedMerchantId={mapFocusMerchantId}
            selectedRadius={selectedRadius}
            onSelectRadius={onSelectRadius}
            onOpenMerchantDetail={handleOpenDetail}
          />
        ) : activeTab === 'favorit' ? (
          <BuyerFavoritesView
            merchants={merchants}
            favoriteMerchantIds={favoriteMerchantIds}
            favoriteProductIds={favoriteProductIds}
            onToggleFavoriteMerchant={onToggleFavoriteMerchant}
            onToggleFavoriteProduct={onToggleFavoriteProduct}
            onOpenMerchantDetail={handleOpenDetail}
            onExploreHome={() => onChangeTab('beranda')}
          />
        ) : activeTab === 'notif' ? (
          <BuyerNotificationsView
            merchants={merchants}
            categories={categories}
            settings={notificationSettings}
            onUpdateSettings={onUpdateNotificationSettings}
            notifications={notifications}
            lastNotifiedAtMs={lastNotifiedAtMs}
            onSimulateMerchantPassing={onSimulateMerchantPassing}
            onResetCooldowns={onResetCooldowns}
            onMarkAllRead={onMarkAllRead}
            onOpenMerchantDetail={handleOpenDetail}
          />
        ) : (
          <BuyerAccountView
            favoriteMerchantsCount={favoriteMerchantIds.length}
            favoriteProductsCount={favoriteProductIds.length}
            preferences={buyerPreferences}
            categories={categories}
            onUpdatePreferences={onUpdateBuyerPreferences}
            onSwitchToMerchantMode={onSwitchToMerchantMode}
            onResetDemoData={onResetDemoData}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation (5 items: Beranda, Peta, Favorit, Notif, Akun) */}
      <nav
        aria-label="Navigasi Pembeli"
        className="grid grid-cols-5 bg-white border-t border-slate-200 px-1 py-1 shrink-0"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = !selectedMerchant && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectMerchantId(null);
                onChangeTab(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#EA580C] bg-orange-50/70'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center font-mono tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
