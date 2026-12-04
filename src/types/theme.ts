export type PhotoPosition = 'left' | 'center' | 'right' | 'header' | 'sidebar';
export type PhotoShape = 'square' | 'rectangle' | 'circle' | 'rounded';
export type PhotoFrame = 'none' | 'thin' | 'decorative';
export type PhotoSize = 'sm' | 'md' | 'lg';
export type SectionSpacing = 'compact' | 'normal' | 'relaxed';
export type BorderStyle = 'none' | 'solid' | 'double' | 'ornate';
export type DividerStyle = 'none' | 'line' | 'double' | 'dots';
export type BackgroundMotif = 'solid' | 'gradient' | 'paper' | 'floral' | 'geometric' | 'heritage';

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  fontFamily: string;
  headingFont: string;
  bodySize: number;
  headingSize: number;
  photoPosition: PhotoPosition;
  photoSize: PhotoSize;
  /** Unset means the template's own frame is used. */
  photoShape?: PhotoShape;
  photoFrame?: PhotoFrame;
  photoShadow?: boolean;
  sectionSpacing: SectionSpacing;
  borderStyle: BorderStyle;
  dividerStyle: DividerStyle;
  showPhoto: boolean;
  showDecorations: boolean;
  backgroundMotif?: BackgroundMotif;
  pageMargin?: number;
}

export const FONT_OPTIONS = [
  'Playfair Display',
  'Cormorant Garamond',
  'Libre Baskerville',
  'EB Garamond',
  'Lora',
  'Cinzel',
  'Fraunces',
  'Inter',
  'Source Sans 3',
  'Poppins',
  'Outfit',
  'Mukta',
  'Noto Sans Devanagari',
  'Tiro Devanagari Hindi',
] as const;

export const DEVANAGARI_FONTS = new Set<string>([
  'Mukta',
  'Noto Sans Devanagari',
  'Tiro Devanagari Hindi',
]);
