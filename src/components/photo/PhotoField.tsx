import { useRef, useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { PhotoValidationError, cropImage, fileToPhoto } from '@/utils/photo';

export function PhotoField() {
  const { t } = useI18n();
  const photo = useBiodataStore((state) => state.biodata.personal.photo);
  const original = useBiodataStore((state) => state.biodata.personal.photoOriginal);
  const setPersonal = useBiodataStore((state) => state.setPersonal);
  const toast = useBiodataStore((state) => state.toast);
  const inputRef = useRef<HTMLInputElement>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [error, setError] = useState('');

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      const compressed = await fileToPhoto(file);
      setPersonal({ photoOriginal: compressed, photo: compressed });
    } catch (caught) {
      const code = caught instanceof PhotoValidationError ? caught.code : 'error.photoType';
      setError(t(code));
    }
  }

  async function applyCrop() {
    if (!original || !pixels) return;
    try {
      const next = await cropImage(original, pixels);
      setPersonal({ photo: next });
      setCropOpen(false);
    } catch {
      toast(t('error.photoType'), 'error');
    }
  }

  return (
    <div className="rounded-3xl border border-dashed border-ink/20 bg-white p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-2xl bg-canvas">
          {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <span className="px-2 text-center text-xs text-ink/50">{t('field.photo')}</span>}
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-ink">{t('photo.drop')}</p>
          <p className="text-xs text-ink/60">{t('hint.photo')}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => inputRef.current?.click()}>
              {photo ? t('common.replace') : t('common.upload')}
            </Button>
            {original ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setCrop({ x: 0, y: 0 });
                  setZoom(1);
                  setCropOpen(true);
                }}
              >
                {t('common.crop')}
              </Button>
            ) : null}
            {photo ? (
              <Button variant="ghost" onClick={() => setPersonal({ photo: null, photoOriginal: null })}>
                {t('common.remove')}
              </Button>
            ) : null}
          </div>
          {error ? <p className="text-xs text-red-700">{error}</p> : null}
        </div>
      </div>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={t('field.photo')}
        onChange={(event) => {
          void onFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {cropOpen && original ? (
        <Modal title={t('photo.cropTitle')} onClose={() => setCropOpen(false)}>
          <div className="relative h-80 overflow-hidden rounded-2xl bg-ink">
            <Cropper
              image={original}
              crop={crop}
              zoom={zoom}
              aspect={3 / 4}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, area) => setPixels(area)}
            />
          </div>
          <label className="mt-4 block text-sm">
            {t('photo.zoom')}
            <input
              className="mt-2 w-full"
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              aria-label={t('photo.zoom')}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </label>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCropOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void applyCrop()}>{t('common.apply')}</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
