import { useState } from 'react';
import { CheckCircle2, Edit3, ImagePlus, Plus, Trash2, XCircle } from 'lucide-react';
import type { CategoryFilter, CategoryRecord, Merchant, ProductItem } from '../../types/yukjajan';
import { PRODUCT_IMAGE_PRESETS } from '../../data/purwokertoSeed';
import { compressImageFile } from '../../utils/imageCompression';
import { formatRupiah } from '../../utils/yukjajanLogic';
import { VisualThumbnail } from '../StatusBadge';

interface MerchantProductsViewProps {
  merchant: Merchant;
  categories: CategoryRecord[];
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
}

export function MerchantProductsView({
  merchant,
  categories,
  onToggleProductStock,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}: MerchantProductsViewProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryFilter, 'Semua'>>(
    merchant.category
  );
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('porsi');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [compressionInfo, setCompressionInfo] = useState<{
    originalLabel: string;
    compressedLabel: string;
  } | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableCategories = categories
    .filter((c) => c.active)
    .map((c) => c.name as Exclude<CategoryFilter, 'Semua'>);

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setName('');
    setCategory(merchant.category);
    setPrice('');
    setUnit('porsi');
    setImageUrl('');
    setCompressionInfo(null);
    setIsCompressing(false);
    setErrorMsg(null);
  };

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setCategory(merchant.category);
    setPrice('');
    setUnit(merchant.category === 'Toko' ? 'bungkus' : 'porsi');
    setImageUrl(merchant.imageUrl ?? PRODUCT_IMAGE_PRESETS[0].imageUrl);
    setCompressionInfo(null);
    setIsCompressing(false);
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEdit = (p: ProductItem) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setPrice(String(p.price));
    setUnit(p.unit);
    setImageUrl(p.imageUrl ?? '');
    setCompressionInfo(null);
    setIsCompressing(false);
    setErrorMsg(null);
    setFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    setErrorMsg(null);
    try {
      const result = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.76,
      });
      setImageUrl(result.dataUrl);
      setCompressionInfo({
        originalLabel: result.originalLabel,
        compressedLabel: result.compressedLabel,
      });
    } catch {
      setErrorMsg('Gagal memproses foto produk. Coba pilih file gambar lain.');
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const trimmedUnit = unit.trim();

    if (!trimmedName) {
      setErrorMsg('Nama produk wajib diisi.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Masukkan harga yang benar (lebih dari Rp0).');
      return;
    }
    if (!trimmedUnit) {
      setErrorMsg('Satuan wajib diisi (contoh: porsi, kg, gelas).');
      return;
    }

    const finalImageUrl = imageUrl.trim() || undefined;

    if (editingId) {
      onUpdateProduct(merchant.id, editingId, {
        name: trimmedName,
        category,
        price: Math.round(numericPrice),
        unit: trimmedUnit,
        imageUrl: finalImageUrl,
      });
    } else {
      onAddProduct(merchant.id, {
        name: trimmedName,
        category,
        price: Math.round(numericPrice),
        unit: trimmedUnit,
        stock: 'Tersedia',
        imageUrl: finalImageUrl,
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">Daftar Produk</h2>
          <p className="text-xs text-slate-600">
            Ubah stok Tersedia atau Habis dengan satu sentuhan.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Add/Edit Product Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-orange-300 rounded-2xl p-4 space-y-3"
          noValidate
        >
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            {editingId ? 'Ubah Produk' : 'Tambah Produk Baru'}
          </h3>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#DC2626] bg-red-50 p-2.5 rounded-xl border border-red-200">
              {errorMsg}
            </p>
          )}

          <div className="space-y-1">
            <label htmlFor="prod-name" className="text-xs font-bold text-slate-700 block">
              Nama Produk
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Mendoan hangat isi 4"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label htmlFor="prod-price" className="text-xs font-bold text-slate-700 block">
                Harga (Rp)
              </label>
              <input
                id="prod-price"
                type="number"
                min="100"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="12000"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono tabular-nums text-[#0F172A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prod-unit" className="text-xs font-bold text-slate-700 block">
                Satuan
              </label>
              <input
                id="prod-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="porsi / kg / gelas"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="prod-cat" className="text-xs font-bold text-slate-700 block">
              Kategori
            </label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Exclude<CategoryFilter, 'Semua'>)
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-[#0F172A]"
            >
              {availableCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Foto Produk Picker & Upload */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">Foto Produk</span>
              <label className="min-h-[34px] px-2.5 py-1 rounded-lg border border-orange-300 bg-orange-50 text-[#EA580C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-orange-100">
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unggah Foto</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <VisualThumbnail
                src={imageUrl || undefined}
                alt={name || 'Pratinjau foto produk'}
                category={category}
                className="w-14 h-14 rounded-xl border border-slate-200"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-[11px] font-medium text-slate-600">
                  {isCompressing
                    ? 'Mengompresi foto agar hemat kuota...'
                    : 'Foto unggahan otomatis dikompresi ringan untuk jaringan lemah.'}
                </p>
                {compressionInfo && (
                  <p
                    data-testid="compression-size-badge"
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] text-[11px] font-mono tabular-nums font-bold"
                  >
                    <span>
                      Ukuran: {compressionInfo.originalLabel} →{' '}
                      {compressionInfo.compressedLabel}
                    </span>
                  </p>
                )}
                {imageUrl && (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl('');
                        setCompressionInfo(null);
                      }}
                      className="text-[11px] font-bold text-slate-500 hover:text-[#DC2626]"
                    >
                      Pakai ikon kategori saja
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {PRODUCT_IMAGE_PRESETS.map((preset) => {
                const isPicked = imageUrl === preset.imageUrl;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setImageUrl(preset.imageUrl);
                      setCompressionInfo(null);
                    }}
                    title={preset.label}
                    aria-label={`Pilih foto ${preset.label}`}
                    aria-pressed={isPicked}
                    className={`rounded-xl overflow-hidden border-2 p-0.5 transition-colors ${
                      isPicked
                        ? 'border-[#EA580C] bg-orange-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={preset.imageUrl}
                      alt={preset.label}
                      className="w-full h-11 object-cover rounded-lg"
                    />
                    <span className="block text-[9px] font-bold text-slate-700 truncate px-0.5 py-0.5">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Produk'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Product List */}
      {merchant.products.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2">
          <p className="text-sm font-bold text-[#0F172A]">Belum ada produk terdaftar.</p>
          <p className="text-xs text-slate-600">
            Tambahkan daganganmu agar pembeli sekitar bisa melihat harga & stok.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5" data-testid="merchant-product-list">
          {merchant.products.map((product) => {
            const isAvailable = product.stock === 'Tersedia';
            return (
              <div
                key={product.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <VisualThumbnail
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    className="w-14 h-14 rounded-xl"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[#0F172A] truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs font-mono tabular-nums font-bold text-slate-700 mt-0.5">
                      {formatRupiah(product.price)}{' '}
                      <span className="font-sans font-normal text-slate-500">
                        / {product.unit} · {product.category}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onToggleProductStock(merchant.id, product.id)}
                    aria-label={`Ubah stok ${product.name} (saat ini ${product.stock})`}
                    className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                      isAvailable
                        ? 'bg-emerald-50 border-emerald-300 text-[#16A34A]'
                        : 'bg-red-50 border-red-300 text-[#DC2626]'
                    }`}
                  >
                    {isAvailable ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>Stok: {product.stock}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      aria-label={`Ubah ${product.name}`}
                      className="min-w-[42px] min-h-[42px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(merchant.id, product.id)}
                      aria-label={`Hapus ${product.name}`}
                      className="min-w-[42px] min-h-[42px] rounded-xl border border-red-200 text-[#DC2626] hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
