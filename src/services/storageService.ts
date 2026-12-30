import {
  deleteObject,
  getDownloadURL,
  ref,
  StorageError,
  uploadBytesResumable,
} from 'firebase/storage';
import { auth, storage, STORAGE_BUCKET } from '../lib/firebase';

export type StorageFolder = 'products' | 'categories' | 'recipes' | 'banners' | 'logos' | 'users';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
};
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

export interface UploadedImageResult {
  url: string;
  path: string;
  fileName: string;
  size: number;
  contentType: string;
  bucket: string;
}

export interface StorageDiagnosticInfo {
  code: string;
  message: string;
  httpStatus: number | null;
  serverResponse: string | null;
  bucket: string;
  path: string;
  projectId: string;
  isSignedIn: boolean;
  uid: string | null;
  emailVerified: boolean;
  hasAdminClaim: boolean;
}

function resolveMimeType(file: File): string {
  const raw = (file.type || '').toLowerCase().trim();
  if (raw) return raw === 'image/jpg' ? 'image/jpeg' : raw;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return EXT_TO_MIME[ext] || '';
}

export function validateImageFile(file: File): string | null {
  const mime = resolveMimeType(file);
  if (!mime || !ALLOWED_TYPES.includes(mime)) {
    return 'Format non pris en charge. Utilisez JPG, PNG, WebP ou AVIF.';
  }
  if (file.size <= 0) {
    return 'Le fichier image sélectionné est vide.';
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
    .replace(/^[.-]+/, '')
    .slice(0, 60);
}

function sanitizeSubPath(subPath: string): string {
  return subPath
    .split('/')
    .map((segment) => segment.replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 80))
    .filter(Boolean)
    .join('/');
}

function generateUniquePrefix(): string {
  const ts = Date.now();
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${ts}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${ts}-${Math.random().toString(36).slice(2, 10)}`;
}

function getActiveBucket(): string {
  return STORAGE_BUCKET || storage.app.options.storageBucket || '';
}

function extractHttpStatus(error: StorageError): number | null {
  const custom = (error as unknown as { status_?: number; status?: number; customData?: { serverResponse?: string } });
  if (typeof custom.status_ === 'number' && custom.status_ > 0) return custom.status_;
  if (typeof custom.status === 'number' && custom.status > 0) return custom.status;
  const serverResponse = custom.customData?.serverResponse;
  if (typeof serverResponse === 'string') {
    const match = serverResponse.match(/"code"\s*:\s*(\d{3})/);
    if (match) return Number(match[1]);
  }
  return null;
}

function sanitizeServerResponse(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  // Never leak tokens, keys, or excessively large payloads in logs
  return raw
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[redacted]')
    .replace(/(token=)[^&\s"]+/gi, '$1[redacted]')
    .slice(0, 500);
}

async function buildDiagnostics(error: StorageError, path: string): Promise<StorageDiagnosticInfo> {
  const currentUser = auth.currentUser;
  let hasAdminClaim = false;
  if (currentUser) {
    try {
      const tokenResult = await currentUser.getIdTokenResult();
      hasAdminClaim = tokenResult.claims.admin === true;
    } catch {
      hasAdminClaim = false;
    }
  }
  const custom = error as unknown as { customData?: { serverResponse?: string }; serverResponse?: string };
  const serverResponse = sanitizeServerResponse(
    custom.customData?.serverResponse || custom.serverResponse
  );
  return {
    code: error.code || 'storage/unknown',
    message: error.message || '',
    httpStatus: extractHttpStatus(error),
    serverResponse,
    bucket: getActiveBucket(),
    path,
    projectId: storage.app.options.projectId || '',
    isSignedIn: Boolean(currentUser),
    uid: currentUser?.uid || null,
    emailVerified: Boolean(currentUser?.emailVerified),
    hasAdminClaim,
  };
}

function formatStorageUploadError(diag: StorageDiagnosticInfo): string {
  const lowerResponse = (diag.serverResponse || '').toLowerCase();
  const isMissingBucket =
    diag.code === 'storage/bucket-not-found' ||
    (diag.code === 'storage/unknown' &&
      (diag.httpStatus === 404 || lowerResponse.includes('not found')));

  if (isMissingBucket) {
    return `Le bucket Firebase Storage « ${diag.bucket || 'non configuré'} » est introuvable (HTTP 404) pour le projet « ${diag.projectId || 'inconnu'} ». Activez Firebase Storage dans Firebase Console → Storage (Get Started) et vérifiez la configuration du bucket.`;
  }
  if (diag.code === 'storage/unauthenticated') {
    return 'Session expirée. Veuillez vous reconnecter avec Google avant d’importer une image.';
  }
  if (diag.code === 'storage/unauthorized') {
    return 'Autorisation refusée par Firebase Storage. Vérifiez que votre compte administrateur est autorisé et que storage.rules est bien déployé dans Firebase Console.';
  }
  if (diag.code === 'storage/retry-limit-exceeded') {
    return 'Délai réseau dépassé lors du téléversement. Vérifiez votre connexion Internet et réessayez.';
  }
  if (diag.code === 'storage/canceled') {
    return 'Le téléversement de l’image a été annulé.';
  }
  if (diag.code === 'storage/quota-exceeded') {
    return 'Le quota de stockage Firebase Storage est dépassé.';
  }
  return `Échec du téléversement (${diag.code}). Vérifiez la configuration Firebase Storage et les règles de sécurité.`;
}

export function isManagedStorageUrl(url: string): boolean {
  if (!url) return false;
  const bucket = getActiveBucket();
  if (!bucket) return false;
  if (url.startsWith(`gs://${bucket}/`)) return true;
  if (url.includes(`firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/`)) {
    return true;
  }
  if (url.includes(`firebasestorage.googleapis.com/v0/b/${bucket}/`)) {
    return true;
  }
  if (url.includes(`storage.googleapis.com/${bucket}/`)) {
    return true;
  }
  return false;
}

export async function uploadImageToStorage(
  folder: StorageFolder,
  file: File,
  onProgress?: (percent: number) => void,
  subPath?: string
): Promise<UploadedImageResult> {
  const activeBucket = getActiveBucket();
  if (!activeBucket) {
    throw new Error(
      'Configuration Firebase Storage manquante : aucun bucket de stockage n’est défini.'
    );
  }

  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const mimeType = resolveMimeType(file);
  const safeName = sanitizeFileName(file.name) || 'image.jpg';
  const fileName = `${generateUniquePrefix()}-${safeName}`;
  const cleanSubPath = subPath ? sanitizeSubPath(subPath) : '';
  const path = cleanSubPath ? `${folder}/${cleanSubPath}/${fileName}` : `${folder}/${fileName}`;
  const storageRef = ref(storage, path);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: mimeType,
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
      async (error) => {
        const diag = await buildDiagnostics(error, path);
        console.error('[Firebase Storage Upload Error]', diag);
        reject(new Error(formatStorageUploadError(diag)));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            url,
            path,
            fileName,
            size: file.size,
            contentType: mimeType,
            bucket: activeBucket,
          });
        } catch (err) {
          const storageErr = err as StorageError;
          if (storageErr && typeof storageErr === 'object' && 'code' in storageErr) {
            const diag = await buildDiagnostics(storageErr, path);
            console.error('[Firebase Storage DownloadURL Error]', diag);
            reject(new Error(formatStorageUploadError(diag)));
            return;
          }
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );
  });
}

export async function deleteStorageImageByUrl(url: string): Promise<void> {
  if (!isManagedStorageUrl(url)) return;
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'storage/object-not-found') return;
    console.error('[Firebase Storage Delete Error]', {
      code: code || 'storage/unknown',
      bucket: getActiveBucket(),
    });
  }
}

export async function cleanupRemovedStorageImages(
  previousUrls: string[],
  nextUrls: string[]
): Promise<void> {
  const kept = new Set(nextUrls.filter(Boolean));
  const toDelete = Array.from(new Set(previousUrls.filter((u) => u && !kept.has(u))));
  await Promise.all(toDelete.map((u) => deleteStorageImageByUrl(u)));
}
