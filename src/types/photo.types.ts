export type PhotoAspect = '1:1' | '3:4' | '4:5' | '2:3' | 'original';
export type PhotoCropShape = 'rect' | 'round';
export type PhotoShape = 'square' | 'rectangle' | 'circle' | 'rounded';
export type PhotoFrame = 'none' | 'thin' | 'decorative';

export interface PhotoCropState {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
  aspect: PhotoAspect;
  cropShape: PhotoCropShape;
  /** Pixel crop of the compressed original, after rotation. */
  pixels: { x: number; y: number; width: number; height: number } | null;
  naturalWidth: number;
  naturalHeight: number;
  croppedWidth: number;
  croppedHeight: number;
}

export function defaultPhotoCrop(): PhotoCropState {
  return {
    x: 0,
    y: 0,
    zoom: 1,
    rotation: 0,
    aspect: '3:4',
    cropShape: 'rect',
    pixels: null,
    naturalWidth: 0,
    naturalHeight: 0,
    croppedWidth: 0,
    croppedHeight: 0,
  };
}

export function aspectValue(aspect: PhotoAspect, naturalWidth: number, naturalHeight: number): number {
  if (aspect === '1:1') return 1;
  if (aspect === '3:4') return 3 / 4;
  if (aspect === '4:5') return 4 / 5;
  if (aspect === '2:3') return 2 / 3;
  if (naturalWidth > 0 && naturalHeight > 0) return naturalWidth / naturalHeight;
  return 3 / 4;
}
