export const PHOTO_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/pjpeg', 'image/png', 'image/webp']);
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export type PhotoErrorCode = 'error.photoType' | 'error.photoSize' | 'error.photoRead';

export class PhotoValidationError extends Error {
  code: PhotoErrorCode;

  constructor(code: PhotoErrorCode) {
    super(code);
    this.code = code;
  }
}

const PHOTO_EXTENSION = /\.(jpe?g|png|webp)$/i;

export function validatePhotoFile(file: File): void {
  const type = file.type.toLowerCase();
  const knownType = PHOTO_MIME_TYPES.has(type);
  const extensionOnly = (!type || type === 'application/octet-stream') && PHOTO_EXTENSION.test(file.name);
  if (!knownType && !extensionOnly) throw new PhotoValidationError('error.photoType');
  if (file.size > PHOTO_MAX_BYTES) throw new PhotoValidationError('error.photoSize');
}
