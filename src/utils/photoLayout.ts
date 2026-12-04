import type { PhotoPosition } from '@/types/theme';

export function photoFlexJustify(position: PhotoPosition): 'flex-start' | 'center' | 'flex-end' {
  if (position === 'left' || position === 'sidebar') return 'flex-start';
  if (position === 'right') return 'flex-end';
  return 'center';
}

/** Photo is the first child. Header and center stack it above the name; right places it on the right. */
export function photoLeadDirection(position: PhotoPosition): 'row' | 'row-reverse' | 'column' {
  if (position === 'header' || position === 'center') return 'column';
  if (position === 'right') return 'row-reverse';
  return 'row';
}

/** Photo is the second child. Header puts it above the name; sidebar and left put it on the left. */
export function photoHeaderDirection(position: PhotoPosition): 'row' | 'row-reverse' | 'column' | 'column-reverse' {
  if (position === 'header') return 'column-reverse';
  if (position === 'center') return 'column';
  if (position === 'left' || position === 'sidebar') return 'row-reverse';
  return 'row';
}
