import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../lib/firebase';

export type StorageFolder = 'products' | 'categories' | 'recipes' | 'banners' | 'logos' | 'users';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

export interface UploadedImageResult {
  url: string;
  path: string;
  fileName: string;
  size: number;
  contentType: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Format non pris en charge. Utilisez JPG, PNG, WebP ou AVIF.';
  }
  if (file.size > MAX_SIZE_BYTES) {
    return 'Image trop volumineuse (maximum 5 Mo).';
  }
  return null;
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

export async function uploadImageToStorage(
  folder: StorageFolder,
  file: File,
  onProgress?: (percent: number) => void,
  subPath?: string
): Promise<UploadedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeName = sanitizeFileName(file.name) || 'image.jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const path = subPath ? `${folder}/${subPath}/${fileName}` : `${folder}/${fileName}`;
  const storageRef = ref(storage, path);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public,max-age=31536000',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        if (error.code === 'storage/unauthorized') {
          reject(
            new Error(
              "Autorisation refusée par Firebase Storage. Vérifiez que votre compte est autorisé et que storage.rules est déployé dans la console Firebase."
            )
          );
          return;
        }
        reject(new Error(`Échec du téléversement : ${error.message}`));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            url,
            path,
            fileName,
            size: file.size,
            contentType: file.type,
          });
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );
  });
}

export async function deleteStorageImageByUrl(url: string): Promise<void> {
  if (!url || !url.includes('firebasestorage.googleapis.com')) return;
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch {
    // Non-fatal: the image may already have been removed
  }
}
