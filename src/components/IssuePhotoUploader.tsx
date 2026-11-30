import { useId, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import type { UiLanguage } from '../lib/civic';
import { UI_COPY } from '../lib/i18n';
import { resizeImageToDataUrl } from '../lib/media';

interface IssuePhotoUploaderProps {
  uiLang: UiLanguage;
  photoDataUrl: string;
  photoCaption: string;
  onChange: (next: { photoDataUrl: string; photoCaption: string }) => void;
  compact?: boolean;
}

export function IssuePhotoUploader({
  uiLang,
  photoDataUrl,
  photoCaption,
  onChange,
  compact = false,
}: IssuePhotoUploaderProps) {
  const copy = UI_COPY[uiLang];
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsProcessing(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onChange({ photoDataUrl: dataUrl, photoCaption });
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to attach the selected image.',
      );
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
      />

      {!photoDataUrl ? (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white/85 ${
            compact ? 'px-3 py-2' : 'p-4'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Camera className="h-5 w-5 shrink-0 text-[#334155]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#334155]">
              {copy.photoOptionalPrompt}
            </span>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#0F172A] bg-white px-4 py-2 text-sm font-bold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isProcessing ? copy.photoLoading : copy.photoAddBtn}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-36">
              <img
                src={photoDataUrl}
                alt={photoCaption || 'Uploaded civic issue photo'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex-1 space-y-2.5">
              <div>
                <label
                  htmlFor={`${inputId}-caption`}
                  className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#334155]"
                >
                  {copy.photoNoteLabel}
                </label>
                <input
                  id={`${inputId}-caption`}
                  type="text"
                  value={photoCaption}
                  onChange={(e) =>
                    onChange({ photoDataUrl, photoCaption: e.target.value })
                  }
                  placeholder={copy.photoNotePlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-slate-50 px-3 py-1.5 text-sm font-bold text-[#0F172A] hover:border-[#0F172A]"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.photoChangeBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ photoDataUrl: '', photoCaption: '' })}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-bold text-[#991B1B] hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.photoRemoveBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-sm font-semibold text-[#991B1B]">
          {uploadError}
        </p>
      )}
    </div>
  );
}
