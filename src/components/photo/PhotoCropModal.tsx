import { useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { RotateCw, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/hooks/useI18n';
import type { usePhotoCrop } from '@/hooks/usePhotoCrop';
import { aspectValue, type PhotoAspect, type PhotoCropShape } from '@/types/photo.types';
import { readImageSize } from '@/utils/imageCompression';

const ASPECTS: PhotoAspect[] = ['1:1', '3:4', '4:5', '2:3', 'original'];

export function PhotoCropModal({ cropper }: { cropper: ReturnType<typeof usePhotoCrop> }) {
  const { t } = useI18n();
  const [natural, setNatural] = useState({ width: cropper.original ? 0 : 0, height: 0 });

  useEffect(() => {
    if (!cropper.original) return;
    let cancel = false;
    void readImageSize(cropper.original).then((size) => {
      if (!cancel) setNatural(size);
    });
    return () => {
      cancel = true;
    };
  }, [cropper.original]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cropper.close();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [cropper]);

  if (!cropper.open || !cropper.original) return null;

  return (
    <div className="fixed inset-0 z-50 flex bg-ink/80 p-0 sm:items-center sm:justify-center sm:p-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-crop-title"
        className="flex h-[100dvh] w-full max-w-3xl flex-col bg-[#161311] text-white sm:h-[min(92dvh,840px)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <h2 id="photo-crop-title" className="font-display text-2xl">
            {t('photo.cropTitle')}
          </h2>
          <button type="button" className="min-h-11 px-3 text-sm text-white/80" onClick={cropper.close}>
            {t('common.close')}
          </button>
        </div>
        <div className="relative min-h-0 flex-1 bg-black">
          <Cropper
            image={cropper.original}
            crop={cropper.crop}
            zoom={cropper.zoom}
            rotation={cropper.rotation}
            aspect={aspectValue(cropper.aspect, natural.width, natural.height)}
            cropShape={cropper.cropShape}
            showGrid
            onCropChange={cropper.setCrop}
            onZoomChange={cropper.setZoom}
            onCropComplete={(_area: Area, pixels: Area) => cropper.setPixels(pixels)}
          />
        </div>
        <div className="max-h-[46dvh] space-y-3 overflow-auto px-4 py-3">
          <label className="block text-sm">
            {t('photo.zoom')}
            <input
              className="mt-2 w-full accent-white"
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={cropper.zoom}
              aria-label={t('photo.zoom')}
              onChange={(event) => cropper.setZoom(Number(event.target.value))}
            />
          </label>
          <div>
            <p className="text-sm">{t('photo.aspect')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ASPECTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`min-h-11 border px-3 text-sm ${cropper.aspect === item ? 'border-white bg-white text-ink' : 'border-white/30'}`}
                  onClick={() => cropper.setAspect(item)}
                >
                  {t(`photo.aspect.${item === '1:1' ? 'square' : item === '3:4' ? 'portrait34' : item === '4:5' ? 'portrait45' : item === '2:3' ? 'portrait23' : 'original'}`)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm">{t('photo.cropShape')}</p>
            <div className="mt-2 flex gap-2">
              {(['rect', 'round'] as PhotoCropShape[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`min-h-11 flex-1 border px-3 text-sm ${cropper.cropShape === item ? 'border-white bg-white text-ink' : 'border-white/30'}`}
                  onClick={() => cropper.setCropShape(item)}
                >
                  {t(item === 'rect' ? 'photo.cropRect' : 'photo.cropRound')}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="min-h-11" onClick={cropper.rotateQuarter}>
              <RotateCw size={16} aria-hidden />
              {t('photo.rotate')}
            </Button>
            <Button variant="secondary" className="min-h-11" onClick={cropper.reset}>
              <RotateCcw size={16} aria-hidden />
              {t('photo.reset')}
            </Button>
          </div>
          <div className="flex flex-wrap justify-end gap-2 pb-2">
            <Button variant="secondary" className="min-h-11" onClick={cropper.close}>
              {t('common.cancel')}
            </Button>
            <Button className="min-h-11" disabled={cropper.busy || !cropper.pixels} onClick={() => void cropper.apply()}>
              {t('common.apply')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
