import { PhotoValidationError, validatePhotoFile } from '@/utils/imageValidation';

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new PhotoValidationError('error.photoRead'));
    image.src = src;
  });
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new PhotoValidationError('error.photoRead'));
    reader.readAsDataURL(file);
  });
}

export async function compressImage(src: string, maxEdge = 1600, quality = 0.88): Promise<string> {
  const image = await loadImage(src);
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new PhotoValidationError('error.photoRead');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function fileToPhoto(file: File): Promise<string> {
  validatePhotoFile(file);
  try {
    const original = await readFile(file);
    return await compressImage(original);
  } catch (error) {
    if (error instanceof PhotoValidationError) throw error;
    throw new PhotoValidationError('error.photoRead');
  }
}

export async function readImageSize(src: string): Promise<{ width: number; height: number }> {
  const image = await loadImage(src);
  return { width: image.naturalWidth || image.width, height: image.naturalHeight || image.height };
}
