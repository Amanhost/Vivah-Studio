import { useRef, useState, type DragEvent } from 'react';
import { useI18n } from '@/hooks/useI18n';
import { defaultPhotoCrop } from '@/types/photo.types';
import { useBiodataStore } from '@/store/useBiodataStore';
import { fileToPhoto, readImageSize } from '@/utils/imageCompression';
import { PhotoValidationError } from '@/utils/imageValidation';

export function usePhotoUpload(onReady?: () => void) {
  const { t } = useI18n();
  const setPersonal = useBiodataStore((state) => state.setPersonal);
  const toast = useBiodataStore((state) => state.toast);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  async function accept(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      const compressed = await fileToPhoto(file);
      const size = await readImageSize(compressed);
      setPersonal({
        photoOriginal: compressed,
        photo: compressed,
        photoCrop: {
          ...defaultPhotoCrop(),
          naturalWidth: size.width,
          naturalHeight: size.height,
          croppedWidth: size.width,
          croppedHeight: size.height,
        },
      });
      toast(t('photo.uploaded'), 'success');
      onReady?.();
    } catch (caught) {
      const code = caught instanceof PhotoValidationError ? caught.code : 'error.photoRead';
      setError(t(code));
    }
  }

  return {
    error,
    dragging,
    fileRef,
    cameraRef,
    openFile: () => fileRef.current?.click(),
    openCamera: () => cameraRef.current?.click(),
    onFile: (file: File | undefined) => void accept(file),
    dragProps: {
      onDragEnter: (event: DragEvent) => {
        event.preventDefault();
        setDragging(true);
      },
      onDragOver: (event: DragEvent) => {
        event.preventDefault();
        setDragging(true);
      },
      onDragLeave: () => setDragging(false),
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        setDragging(false);
        void accept(event.dataTransfer.files?.[0]);
      },
    },
  };
}
