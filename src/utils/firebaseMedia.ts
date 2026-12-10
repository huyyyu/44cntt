import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase';

const MAX_FIRESTORE_DATA_URL_CHARS = 700_000; // ~525KB binary, safely under 1MB Firestore doc limit

export function fileToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu tệp.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Lỗi đọc tệp.'));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageToDataUrl(
  input: File | Blob | string,
  maxDimension = 960,
  quality = 0.76
): Promise<string> {
  const srcUrl =
    typeof input === 'string' ? input : URL.createObjectURL(input);
  const shouldRevoke = typeof input !== 'string';

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể xử lý tệp ảnh.'));
      el.src = srcUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let result = canvas.toDataURL('image/jpeg', quality);
    if (result.length > MAX_FIRESTORE_DATA_URL_CHARS) {
      result = canvas.toDataURL('image/jpeg', 0.58);
    }
    if (result.length > MAX_FIRESTORE_DATA_URL_CHARS) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.max(1, Math.round(targetWidth * 0.65));
      smallerCanvas.height = Math.max(1, Math.round(targetHeight * 0.65));
      const smallCtx = smallerCanvas.getContext('2d');
      if (smallCtx) {
        smallCtx.drawImage(img, 0, 0, smallerCanvas.width, smallerCanvas.height);
        result = smallerCanvas.toDataURL('image/jpeg', 0.55);
      }
    }
    return result;
  } finally {
    if (shouldRevoke) {
      URL.revokeObjectURL(srcUrl);
    }
  }
}

async function tryUploadToStorage(storagePath: string, file: File): Promise<string> {
  const fileRef = ref(storage, storagePath);
  const snapshot = await uploadBytes(fileRef, file, {
    contentType: file.type || undefined,
  });
  return getDownloadURL(snapshot.ref);
}

export async function tryDeleteFromStorage(storagePath: string): Promise<void> {
  try {
    const fileRef = ref(storage, storagePath);
    await deleteObject(fileRef);
  } catch {
    // Ignore if object does not exist or Storage is not enabled
  }
}

export async function uploadImageWithSyncFallback(
  storagePath: string,
  file: File
): Promise<string> {
  try {
    return await tryUploadToStorage(storagePath, file);
  } catch {
    // Fallback to compressed Data URL so image syncs across all devices via Firestore
    // even if Firebase Storage rules or bucket are not configured yet.
    const compressed = await compressImageToDataUrl(file);
    if (compressed.length > MAX_FIRESTORE_DATA_URL_CHARS) {
      throw new Error('Ảnh quá lớn để đồng bộ. Vui lòng chọn ảnh có kích thước nhỏ hơn.');
    }
    return compressed;
  }
}

export async function uploadMediaWithStorageOrSmallInline(
  storagePath: string,
  file: File
): Promise<string> {
  try {
    return await tryUploadToStorage(storagePath, file);
  } catch {
    // If file is compact enough (< ~500KB), allow inline Firestore sync as fallback
    if (file.size <= 500 * 1024) {
      const dataUrl = await fileToDataUrl(file);
      if (dataUrl.length <= MAX_FIRESTORE_DATA_URL_CHARS) {
        return dataUrl;
      }
    }
    throw new Error(
      'Không thể tải tệp lên Firebase Storage để đồng bộ giữa các máy. Vui lòng kiểm tra mục Storage và Security Rules trong Firebase Console (dự án hoaulis).'
    );
  }
}
