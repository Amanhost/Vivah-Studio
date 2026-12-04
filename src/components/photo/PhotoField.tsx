import { PhotoCropModal } from '@/components/photo/PhotoCropModal';
import { PhotoEditor } from '@/components/photo/PhotoEditor';
import { PhotoUpload } from '@/components/photo/PhotoUpload';
import { usePhotoCrop } from '@/hooks/usePhotoCrop';
import { useI18n } from '@/hooks/useI18n';

export function PhotoField() {
  const { t } = useI18n();
  const cropper = usePhotoCrop();

  return (
    <section className="space-y-3" aria-label={t('field.photo')}>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-ink/50">{t('field.photo')}</h3>
      <PhotoUpload onReady={cropper.begin} />
      <PhotoEditor cropper={cropper} />
      <PhotoCropModal cropper={cropper} />
    </section>
  );
}
