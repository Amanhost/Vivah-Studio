import type { Area } from 'react-easy-crop';

const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

export class PhotoValidationError extends Error {
  code: 'error.photoType' | 'error.photoSize';

  constructor(code: 'error.photoType' | 'error.photoSize') {
    super(code);
    this.code = code;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image'));
    image.src = src;
  });
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function compress(src: string, maxEdge: number, quality: number): Promise<string> {
  const image = await loadImage(src);
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function fileToPhoto(file: File): Promise<string> {
  if (!TYPES.has(file.type)) throw new PhotoValidationError('error.photoType');
  if (file.size > MAX_BYTES) throw new PhotoValidationError('error.photoSize');
  const original = await readFile(file);
  return compress(original, 1600, 0.88);
}

export async function cropImage(src: string, crop: Area): Promise<string> {
  const image = await loadImage(src);
  const scale = Math.min(1, 1200 / Math.max(crop.width, 1));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(crop.width * scale));
  canvas.height = Math.max(1, Math.round(crop.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas.toDataURL('image/jpeg', 0.9);
}
