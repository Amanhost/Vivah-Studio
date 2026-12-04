import { Camera, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/hooks/useI18n';
import { usePhotoUpload } from '@/hooks/usePhotoUpload';
import { useBiodataStore } from '@/store/useBiodataStore';

export function PhotoUpload({ busyLabel, onReady }: { busyLabel?: string; onReady?: () => void }) {
  const { t } = useI18n();
  const photo = useBiodataStore((state) => state.biodata.personal.photo);
  const upload = usePhotoUpload(onReady);

  return (
    <div
      {...upload.dragProps}
      className={`border border-dashed bg-white p-4 ${upload.dragging ? 'border-wine bg-wine/5' : 'border-ink/25'}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink/10 bg-canvas text-wine">
          <ImagePlus size={20} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">{photo ? t('photo.replace') : t('photo.drop')}</p>
          <p className="mt-1 text-xs leading-5 text-ink/60">{t('photo.formats')}</p>
          <p className="text-xs leading-5 text-ink/60">{t('hint.photo')}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={upload.openFile}>
          {photo ? t('common.replace') : t('common.upload')}
        </Button>
        <Button variant="secondary" onClick={upload.openCamera}>
          <Camera size={16} aria-hidden />
          {t('photo.camera')}
        </Button>
        {busyLabel ? <span className="self-center text-xs text-ink/60">{busyLabel}</span> : null}
      </div>
      {upload.error ? <p className="mt-2 text-xs text-red-700">{upload.error}</p> : null}
      <input
        ref={upload.fileRef}
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        aria-label={t('field.photo')}
        onChange={(event) => {
          upload.onFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <input
        ref={upload.cameraRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="user"
        aria-label={t('photo.camera')}
        onChange={(event) => {
          upload.onFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
