import type { Area } from 'react-easy-crop';
import { loadImage } from '@/utils/imageCompression';
import { PhotoValidationError } from '@/utils/imageValidation';

function rotateSize(width: number, height: number, rotation: number): { width: number; height: number } {
  const radians = (rotation * Math.PI) / 180;
  return {
    width: Math.abs(Math.cos(radians) * width) + Math.abs(Math.sin(radians) * height),
    height: Math.abs(Math.sin(radians) * width) + Math.abs(Math.cos(radians) * height),
  };
}

/** Draws the rotated crop onto a canvas and returns a JPEG data URL. */
export async function cropImage(src: string, crop: Area, rotation = 0): Promise<string> {
  const image = await loadImage(src);
  const radians = (rotation * Math.PI) / 180;
  const bounds = rotateSize(image.width, image.height, rotation);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bounds.width));
  canvas.height = Math.max(1, Math.round(bounds.height));
  const context = canvas.getContext('2d');
  if (!context) throw new PhotoValidationError('error.photoRead');
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(radians);
  context.translate(-image.width / 2, -image.height / 2);
  context.drawImage(image, 0, 0);

  const output = document.createElement('canvas');
  const scale = Math.min(1, 1400 / Math.max(crop.width, crop.height, 1));
  output.width = Math.max(1, Math.round(crop.width * scale));
  output.height = Math.max(1, Math.round(crop.height * scale));
  const outputContext = output.getContext('2d');
  if (!outputContext) throw new PhotoValidationError('error.photoRead');
  outputContext.drawImage(
    canvas,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    output.width,
    output.height,
  );
  return output.toDataURL('image/jpeg', 0.92);
}
