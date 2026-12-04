import type { CSSProperties } from 'react';
import type { ThemeSettings } from '@/types/theme';

/**
 * Shared photograph frame for every template. The cropped image is unchanged;
 * shape, border, and shadow are presentation only.
 */
export function BiodataProfilePhoto({
  src,
  width,
  height,
  theme,
  fallbackRadius = 0,
  fallbackBorder,
  objectPosition = 'center',
}: {
  src: string;
  width: number;
  height: number;
  theme?: ThemeSettings;
  fallbackRadius?: number | string;
  fallbackBorder?: string;
  objectPosition?: string;
}) {
  const shape = theme?.photoShape;
  const frame = theme?.photoFrame;
  const color = theme?.secondaryColor || theme?.borderColor || '#7a1f2b';
  let radius: number | string = fallbackRadius;
  if (shape === 'circle') radius = '50%';
  else if (shape === 'rounded') radius = 18;
  else if (shape === 'square' || shape === 'rectangle') radius = 0;

  let border = fallbackBorder;
  if (frame === 'none') border = undefined;
  else if (frame === 'thin') border = `2px solid ${color}`;
  else if (frame === 'decorative') border = `4px double ${color}`;

  const style: CSSProperties = {
    width,
    height,
    borderRadius: radius,
    overflow: 'hidden',
    border,
    flex: 'none',
    background: '#efe8df',
    boxShadow: theme?.photoShadow ? '0 10px 22px rgba(44, 33, 24, 0.22)' : undefined,
  };

  return (
    <div style={style}>
      <img
        src={src}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition, display: 'block', maxWidth: 'none' }}
      />
    </div>
  );
}
