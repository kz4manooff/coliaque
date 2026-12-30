import { ChangeEvent, useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import {
  StorageFolder,
  uploadImageToStorage,
} from '../../services/storageService';

interface SingleImageUploaderProps {
  folder: StorageFolder;
  subPath?: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}

export function SingleImageUploader({
  folder,
  subPath,
  label,
  value,
  onChange,
  hint = 'JPG, PNG, WebP ou AVIF · Max 5 Mo',
}: SingleImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);

    try {
      const uploaded = await uploadImageToStorage(folder, file, setProgress, subPath);
      setFailedPreviewUrl(null);
      onChange(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    setFailedPreviewUrl(null);
    onChange('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#14221B]">{label}</span>
        <span className="text-xs text-[#4E6056]">{hint}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-lg border border-[#07552F]/15 bg-[#F8F7F2] overflow-hidden shrink-0 flex items-center justify-center">
          {value && failedPreviewUrl !== value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              onError={() => setFailedPreviewUrl(value)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Upload className="w-5 h-5 text-[#4E6056]/60" />
          )}
        </div>

        <div className="flex-1 space-y-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E6F0D7] text-[#07552F] hover:bg-[#07552F] hover:text-white transition-colors disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Téléversement {progress}%</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{value ? 'Remplacer l’image' : 'Importer une image'}</span>
                </>
              )}
            </button>

            {value && !uploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Retirer</span>
              </button>
            )}
          </div>

          {uploading && (
            <div className="w-full h-1.5 rounded-full bg-[#E6F0D7] overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="h-full bg-[#78B943] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <input
            type="url"
            value={value}
            onChange={(e) => {
              setFailedPreviewUrl(null);
              onChange(e.target.value);
            }}
            placeholder="Ou collez une URL d’image directe (https://...)"
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-xs text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#B42318]/20 rounded-lg px-3 py-2" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface MultiImageUploaderProps {
  folder: StorageFolder;
  subPath?: string;
  images: string[];
  onChange: (urls: string[]) => void;
}

export function MultiImageUploader({
  folder,
  subPath,
  images,
  onChange,
}: MultiImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 12 - images.length);
    if (remainingSlots === 0) {
      setError('Maximum 12 images par produit.');
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);

    try {
      const toUpload = files.slice(0, remainingSlots);
      const uploadedUrls: string[] = [];
      for (let i = 0; i < toUpload.length; i++) {
        const res = await uploadImageToStorage(
          folder,
          toUpload[i],
          (pct) => {
            const globalPct = Math.round(((i + pct / 100) / toUpload.length) * 100);
            setProgress(globalPct);
          },
          subPath
        );
        uploadedUrls.push(res.url);
      }
      onChange([...images, ...uploadedUrls]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const chosen = images[idx];
    onChange([chosen, ...images.filter((_, i) => i !== idx)]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#14221B]">
          Photos du produit ({images.length}/12)
        </span>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading || images.length >= 12}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#07552F] text-white hover:bg-[#053E22] disabled:opacity-60 transition-colors"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Téléversement {progress}%</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>Ajouter des images</span>
              </>
            )}
          </button>
        </div>
      </div>

      {uploading && (
        <div className="w-full h-1.5 rounded-full bg-[#E6F0D7] overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full bg-[#78B943] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="rounded-lg border border-[#07552F]/15 bg-[#F8F7F2] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-white">
                <img
                  src={url}
                  alt={`Produit ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2 flex items-center justify-between gap-1 text-[11px]">
                {idx === 0 ? (
                  <span className="font-semibold text-[#07552F]">Principale</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makePrimary(idx)}
                    className="font-medium text-[#4E6056] hover:text-[#07552F]"
                  >
                    Définir 1re
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="text-[#B42318] hover:underline"
                  aria-label={`Supprimer l'image ${idx + 1}`}
                >
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#07552F]/25 bg-[#F8F7F2] p-6 text-center text-xs text-[#4E6056]">
          Aucune image importée. Ajoutez une ou plusieurs photos (stockées dans Firebase Storage sous{' '}
          <code className="text-[#07552F]">
            /{folder}/{subPath ? `${subPath}/` : ''}
          </code>
          ).
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#B42318]/20 rounded-lg px-3 py-2" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
