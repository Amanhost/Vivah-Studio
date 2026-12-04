export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

export function spacingPx(spacing: 'compact' | 'normal' | 'relaxed'): number {
  if (spacing === 'compact') return 8;
  if (spacing === 'relaxed') return 18;
  return 12;
}

export function photoFrame(size: 'sm' | 'md' | 'lg'): { width: number; height: number } {
  if (size === 'sm') return { width: 108, height: 140 };
  if (size === 'lg') return { width: 168, height: 214 };
  return { width: 136, height: 174 };
}

export function sectionTitleSize(headingSize: number): number {
  return Math.round(Math.min(22, Math.max(13, headingSize * 0.46)));
}
