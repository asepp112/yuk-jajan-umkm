import { formatFileSize } from './yukjajanLogic';

export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  originalLabel: string;
  compressedLabel: string;
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.max(1, Math.floor((base64.length * 3) / 4));
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<CompressedImageResult> {
  const maxWidth = options.maxWidth ?? 800;
  const maxHeight = options.maxHeight ?? 800;
  const quality = options.quality ?? 0.76;
  const originalBytes = file.size;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gambar tidak dapat dimuat.'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || maxWidth;
    const srcH = img.naturalHeight || maxHeight;
    const ratio = Math.min(maxWidth / srcW, maxHeight / srcH, 1);
    const targetW = Math.max(1, Math.round(srcW * ratio));
    const targetH = Math.max(1, Math.round(srcH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallbackUrl = await readAsDataUrl(file);
      const fallbackBytes = estimateDataUrlBytes(fallbackUrl);
      return {
        dataUrl: fallbackUrl,
        originalBytes,
        compressedBytes: fallbackBytes,
        width: srcW,
        height: srcH,
        originalLabel: formatFileSize(originalBytes),
        compressedLabel: formatFileSize(fallbackBytes),
      };
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedUrl = canvas.toDataURL('image/jpeg', quality);
    const compressedBytes = estimateDataUrlBytes(compressedUrl);

    return {
      dataUrl: compressedUrl,
      originalBytes,
      compressedBytes,
      width: targetW,
      height: targetH,
      originalLabel: formatFileSize(originalBytes),
      compressedLabel: formatFileSize(compressedBytes),
    };
  } catch {
    const fallbackUrl = await readAsDataUrl(file);
    const fallbackBytes = estimateDataUrlBytes(fallbackUrl);
    return {
      dataUrl: fallbackUrl,
      originalBytes,
      compressedBytes: fallbackBytes,
      width: maxWidth,
      height: maxHeight,
      originalLabel: formatFileSize(originalBytes),
      compressedLabel: formatFileSize(fallbackBytes),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
