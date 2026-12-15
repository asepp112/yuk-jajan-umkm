import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Radio,
  Store,
  ShoppingBag,
  Utensils,
  Leaf,
  CupSoda,
  XCircle,
} from 'lucide-react';
import type { CategoryFilter, Merchant } from '../types/yukjajan';
import { getMerchantStatus } from '../utils/yukjajanLogic';

interface StatusBadgeProps {
  merchant: Merchant;
  showSubLabel?: boolean;
  compact?: boolean;
}

export function StatusBadge({
  merchant,
  showSubLabel = false,
  compact = false,
}: StatusBadgeProps) {
  const status = getMerchantStatus(merchant);

  const toneClasses: Record<typeof status.tone, string> = {
    green: 'bg-[#16A34A] text-white',
    orange: 'bg-[#EA580C] text-white',
    red: 'bg-[#DC2626] text-white',
    amber: 'bg-[#B45309] text-white',
    gray: 'bg-[#475569] text-white',
  };

  const Icon =
    status.code === 'LIVE'
      ? Radio
      : status.code === 'BUKA'
        ? CheckCircle2
        : status.code === 'TUTUP'
          ? XCircle
          : status.code === 'BELUM_KONFIRMASI'
            ? HelpCircle
            : Clock;

  return (
    <div className="inline-flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${toneClasses[status.tone]}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status.label}</span>
      </span>
      {showSubLabel && (
        <span className="text-xs font-medium text-slate-600 leading-tight">
          {status.subLabel}
        </span>
      )}
    </div>
  );
}

interface VisualThumbnailProps {
  src?: string;
  alt: string;
  category: Exclude<CategoryFilter, 'Semua'> | string;
  className?: string;
}

export function VisualThumbnail({
  src,
  alt,
  category,
  className = 'w-16 h-16 rounded-xl',
}: VisualThumbnailProps) {
  const CategoryIcon =
    category === 'Makanan'
      ? Utensils
      : category === 'Sayur'
        ? Leaf
        : category === 'Minuman'
          ? CupSoda
          : category === 'Toko'
            ? Store
            : ShoppingBag;

  const bgByCat: Record<string, string> = {
    Makanan: 'bg-orange-100 text-orange-700',
    Sayur: 'bg-emerald-100 text-emerald-700',
    Minuman: 'bg-amber-100 text-amber-700',
    Toko: 'bg-slate-200 text-slate-700',
  };

  if (src) {
    return (
      <div className={`relative overflow-hidden shrink-0 bg-orange-50 ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center shrink-0 ${
        bgByCat[category] ?? 'bg-orange-100 text-orange-700'
      } ${className}`}
      aria-label={alt}
    >
      <CategoryIcon className="w-7 h-7" aria-hidden="true" />
    </div>
  );
}
