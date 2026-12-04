import { useState } from 'react';
import type { Area, Point } from 'react-easy-crop';
import { useI18n } from '@/hooks/useI18n';
import { defaultPhotoCrop, type PhotoAspect, type PhotoCropShape } from '@/types/photo.types';
import { useBiodataStore } from '@/store/useBiodataStore';
import { cropImage } from '@/utils/imageCrop';

export function usePhotoCrop() {
  const { t } = useI18n();
  const original = useBiodataStore((state) => state.biodata.personal.photoOriginal);
  const saved = useBiodataStore((state) => state.biodata.personal.photoCrop);
  const setPersonal = useBiodataStore((state) => state.setPersonal);
  const setTheme = useBiodataStore((state) => state.setTheme);
  const toast = useBiodataStore((state) => state.toast);
  const [open, setOpen] = useState(false);
  const [crop, setCrop] = useState<Point>({ x: saved?.x ?? 0, y: saved?.y ?? 0 });
  const [zoom, setZoom] = useState(saved?.zoom ?? 1);
  const [rotation, setRotation] = useState(saved?.rotation ?? 0);
  const [aspect, setAspect] = useState<PhotoAspect>(saved?.aspect ?? '3:4');
  const [cropShape, setCropShape] = useState<PhotoCropShape>(saved?.cropShape ?? 'rect');
  const [pixels, setPixels] = useState<Area | null>(saved?.pixels);
  const [busy, setBusy] = useState(false);

  function begin() {
    const current = useBiodataStore.getState().biodata.personal.photoCrop ?? defaultPhotoCrop();
    setCrop({ x: current.x, y: current.y });
    setZoom(current.zoom);
    setRotation(current.rotation);
    setAspect(current.aspect);
    setCropShape(current.cropShape);
    setPixels(current.pixels);
    setOpen(true);
  }

  function reset() {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAspect('3:4');
    setCropShape('rect');
  }

  async function apply() {
    if (!original || !pixels) return;
    setBusy(true);
    try {
      const current = useBiodataStore.getState().biodata.personal.photoCrop ?? defaultPhotoCrop();
      const next = await cropImage(original, pixels, rotation);
      setPersonal({
        photo: next,
        photoCrop: {
          ...current,
          x: crop.x,
          y: crop.y,
          zoom,
          rotation,
          aspect,
          cropShape,
          pixels,
          croppedWidth: Math.round(pixels.width),
          croppedHeight: Math.round(pixels.height),
        },
      });
      if (cropShape === 'round') setTheme({ photoShape: 'circle' });
      setOpen(false);
      toast(t('photo.applied'), 'success');
    } catch {
      toast(t('error.photoRead'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return {
    open,
    close: () => setOpen(false),
    begin,
    crop,
    setCrop,
    zoom,
    setZoom,
    rotation,
    setRotation: (value: number) => setRotation(((value % 360) + 360) % 360),
    rotateQuarter: () => setRotation((current) => (current + 90) % 360),
    aspect,
    setAspect,
    cropShape,
    setCropShape,
    setPixels,
    pixels,
    reset,
    apply,
    busy,
    original,
  };
}
