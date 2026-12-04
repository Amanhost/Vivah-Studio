import type { TranslationKey } from '@/i18n';
import type { BackgroundMotif, ThemeSettings } from '@/types/theme';
import {
  classicTheme,
  columnsTheme,
  floralTheme,
  hinduTheme,
  minimalTheme,
  muslimTheme,
  photoTheme,
  professionalTheme,
  regionalTheme,
  royalTheme,
  simpleTheme,
  traditionalTheme,
} from '@/templates/defaults';
import { GALLERY_STYLES } from '@/templates/gallery/galleryStyles';

export type StudioLayout =
  | 'editorial'
  | 'heritage'
  | 'botanical'
  | 'blackgold'
  | 'couture'
  | 'magazine'
  | 'scandi'
  | 'indian'
  | 'contemporary'
  | 'pastel'
  | 'european'
  | 'geometry'
  | 'punjabi'
  | 'marathi'
  | 'executive'
  | 'portrait'
  | 'vintage'
  | 'typography'
  | 'gallery'
  | 'luxury';

export type HeaderKind = 'mast' | 'band' | 'split' | 'crest' | 'bleed' | 'type';
export type SectionChrome = 'rules' | 'cards' | 'table' | 'index' | 'quiet';
export type PhotoSlot = 'top' | 'left' | 'right' | 'circle' | 'rail';
export type OrnamentKind = 'none' | 'corners' | 'floral' | 'geo' | 'mandala' | 'line';

export interface StudioDesign {
  id: string;
  name: string;
  blurb: string;
  collection: StudioLayout;
  categoryKey: TranslationKey;
  free: boolean;
  header: HeaderKind;
  chrome: SectionChrome;
  photo: PhotoSlot;
  ornament: OrnamentKind;
  columns: 1 | 2;
  motif: BackgroundMotif;
  pad: number;
  theme: ThemeSettings;
}

const RESERVED = new Set(
  [
    traditionalTheme,
    minimalTheme,
    royalTheme,
    classicTheme,
    floralTheme,
    professionalTheme,
    simpleTheme,
    columnsTheme,
    hinduTheme,
    muslimTheme,
    regionalTheme,
    photoTheme,
    ...GALLERY_STYLES.map((style) => style.theme),
  ].map((theme) => theme.primaryColor.toLowerCase()),
);

function hsl(h: number, s: number, l: number): string {
  const sat = s / 100;
  const light = l / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = light - c / 2;
  const channel = (value: number) => Math.round((value + m) * 255).toString(16).padStart(2, '0');
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

function uniquePrimary(seed: number): string {
  let step = 0;
  while (step < 720) {
    const color = hsl((seed * 47 + step * 17) % 360, 42 + (seed % 5) * 7, 22 + (step % 4) * 5);
    if (!RESERVED.has(color)) {
      RESERVED.add(color);
      return color;
    }
    step += 1;
  }
  return hsl(seed % 360, 50, 30);
}

interface CollectionSeed {
  collection: StudioLayout;
  categoryKey: TranslationKey;
  names: string[];
  background: string;
  text: string;
  secondary: string;
  heading: string;
  body: string;
  motif: BackgroundMotif;
  pad: number;
}

const COLLECTIONS: CollectionSeed[] = [
  { collection: 'editorial', categoryKey: 'category.editorial', names: ['Atelier Cover', 'Sunday Feature', 'Ivory Column', 'Quiet Masthead', 'Ledger Essay'], background: '#f7f1e8', text: '#241c16', secondary: '#8c6239', heading: 'Playfair Display', body: 'Libre Baskerville', motif: 'paper', pad: 46 },
  { collection: 'heritage', categoryKey: 'category.heritage', names: ['Court Frame', 'Heirloom Seal', 'Palace Margin', 'Temple Archive', 'Royal Docket'], background: '#fff6ea', text: '#3a2414', secondary: '#b08948', heading: 'Cinzel', body: 'EB Garamond', motif: 'heritage', pad: 40 },
  { collection: 'botanical', categoryKey: 'category.botanical', names: ['Fern Atelier', 'Olive Press', 'Garden Proof', 'Willow Note', 'Sage Ledger'], background: '#f4f7f2', text: '#1d2a22', secondary: '#6d8f71', heading: 'Fraunces', body: 'Source Sans 3', motif: 'floral', pad: 42 },
  { collection: 'blackgold', categoryKey: 'category.blackgold', names: ['Noir Gild', 'Midnight Rule', 'Obsidian Crest', 'Lampblack', 'Gilded Night'], background: '#14110e', text: '#f4ead7', secondary: '#d4b483', heading: 'Cinzel', body: 'Cormorant Garamond', motif: 'solid', pad: 44 },
  { collection: 'couture', categoryKey: 'category.couture', names: ['Silk Proof', 'Couture Card', 'Blush Atelier', 'Ribbon Margin', 'Soft Arch'], background: '#fbf6f4', text: '#3a2a2a', secondary: '#c48984', heading: 'Great Vibes', body: 'Lora', motif: 'floral', pad: 40 },
  { collection: 'magazine', categoryKey: 'category.magazine', names: ['Issue One', 'Folio Spread', 'City Desk', 'Weekend Edit', 'Caption Story'], background: '#f3f0ea', text: '#1c1c1c', secondary: '#9a3412', heading: 'Fraunces', body: 'Inter', motif: 'solid', pad: 36 },
  { collection: 'scandi', categoryKey: 'category.scandi', names: ['Pale Room', 'Birch Line', 'North Margin', 'Still Life', 'White Oak'], background: '#fbfbfa', text: '#222222', secondary: '#8d8d8d', heading: 'Outfit', body: 'Inter', motif: 'solid', pad: 56 },
  { collection: 'indian', categoryKey: 'category.indian', names: ['Kalash Frame', 'Maroon Court', 'Saffron Border', 'Heirloom Om', 'Festival Page'], background: '#fff8ef', text: '#35160f', secondary: '#c47b2b', heading: 'Tiro Devanagari Hindi', body: 'Tiro Devanagari Hindi', motif: 'heritage', pad: 38 },
  { collection: 'contemporary', categoryKey: 'category.contemporary', names: ['Offset Grid', 'City Block', 'Side Story', 'Modern Nikah', 'New Delhi'], background: '#f6f3ee', text: '#1e2430', secondary: '#c45c26', heading: 'Outfit', body: 'Source Sans 3', motif: 'geometric', pad: 34 },
  { collection: 'pastel', categoryKey: 'category.pastel', names: ['Powder Card', 'Lilac Note', 'Peach Wash', 'Mist Frame', 'Blush Quiet'], background: '#f8f1f4', text: '#3d3140', secondary: '#c9a0b0', heading: 'Lora', body: 'Source Sans 3', motif: 'gradient', pad: 42 },
  { collection: 'european', categoryKey: 'category.european', names: ['Salon Card', 'Vienna Line', 'Crest Essay', 'Ivory Suite', 'Classic Proof'], background: '#f8f4ec', text: '#2a241c', secondary: '#7a6244', heading: 'EB Garamond', body: 'Libre Baskerville', motif: 'paper', pad: 48 },
  { collection: 'geometry', categoryKey: 'category.geometry', names: ['Star Lattice', 'Arch Margin', 'Octagon', 'Quiet Tile', 'Naskh Grid'], background: '#f7f4ec', text: '#16302c', secondary: '#0f4c45', heading: 'Cinzel', body: 'Cormorant Garamond', motif: 'geometric', pad: 36 },
  { collection: 'punjabi', categoryKey: 'category.punjabi', names: ['Phulkari Band', 'Amber Court', 'Dhol Header', 'Festive Rail', 'Gold Dupatta'], background: '#fff7ee', text: '#3a140c', secondary: '#e07a2f', heading: 'Playfair Display', body: 'Mukta', motif: 'heritage', pad: 32 },
  { collection: 'marathi', categoryKey: 'category.marathi', names: ['Shubh Vivah', 'Kolam Page', 'Paithani', 'Ganesh Header', 'Desh Frame'], background: '#fff9f2', text: '#3a160f', secondary: '#9b1b2e', heading: 'Tiro Devanagari Hindi', body: 'Mukta', motif: 'heritage', pad: 36 },
  { collection: 'executive', categoryKey: 'category.executive', names: ['Board Brief', 'Navy Dossier', 'Studio CV', 'Quiet Firm', 'Silver Rail'], background: '#f7f5f2', text: '#1c2430', secondary: '#8aa0b8', heading: 'Outfit', body: 'Source Sans 3', motif: 'solid', pad: 28 },
  { collection: 'portrait', categoryKey: 'category.portrait', names: ['Full Plate', 'Camera Left', 'Gallery Sit', 'Portrait Essay', 'Large Study'], background: '#fbf8f5', text: '#2a2422', secondary: '#a89078', heading: 'Playfair Display', body: 'Cormorant Garamond', motif: 'paper', pad: 28 },
  { collection: 'vintage', categoryKey: 'category.vintage', names: ['Letterpress', 'Sepia Card', 'Kept Letter', 'Archive 1920', 'Wax Seal'], background: '#f3ead7', text: '#3a2c1e', secondary: '#8a5a32', heading: 'Libre Baskerville', body: 'EB Garamond', motif: 'paper', pad: 44 },
  { collection: 'typography', categoryKey: 'category.typography', names: ['Big Name', 'Small Caps', 'One Line', 'Display Only', 'Measured Type'], background: '#ffffff', text: '#161616', secondary: '#b45309', heading: 'Fraunces', body: 'Inter', motif: 'solid', pad: 48 },
  { collection: 'gallery', categoryKey: 'category.gallery', names: ['Plate One', 'Contact Sheet', 'Wide Portrait', 'Caption Row', 'Photo Essay'], background: '#f6f1ea', text: '#241c18', secondary: '#7c5c4a', heading: 'Playfair Display', body: 'Source Sans 3', motif: 'solid', pad: 24 },
  { collection: 'luxury', categoryKey: 'category.luxury', names: ['Single Rule', 'Champagne', 'Quiet Gold', 'Bare Margin', 'Private Edit'], background: '#fbf8f3', text: '#2a241c', secondary: '#c6a15b', heading: 'Cormorant Garamond', body: 'Libre Baskerville', motif: 'solid', pad: 58 },
];

const VARIANTS: Array<Pick<StudioDesign, 'header' | 'chrome' | 'photo' | 'ornament' | 'columns'>> = [
  { header: 'mast', chrome: 'rules', photo: 'top', ornament: 'line', columns: 1 },
  { header: 'split', chrome: 'cards', photo: 'left', ornament: 'corners', columns: 1 },
  { header: 'band', chrome: 'table', photo: 'right', ornament: 'floral', columns: 2 },
  { header: 'crest', chrome: 'index', photo: 'circle', ornament: 'mandala', columns: 1 },
  { header: 'type', chrome: 'quiet', photo: 'rail', ornament: 'geo', columns: 1 },
];

function themeFor(seed: CollectionSeed, index: number, primary: string): ThemeSettings {
  const dark = seed.collection === 'blackgold';
  return {
    primaryColor: primary,
    secondaryColor: seed.secondary,
    backgroundColor: seed.background,
    textColor: seed.text,
    borderColor: dark ? seed.secondary : primary,
    fontFamily: seed.body,
    headingFont: index === 4 ? 'Cormorant Garamond' : seed.heading,
    bodySize: seed.collection === 'scandi' || seed.collection === 'luxury' ? 12 : 13,
    headingSize: seed.collection === 'typography' ? 42 : seed.collection === 'scandi' ? 28 : 32,
    photoPosition: VARIANTS[index].photo === 'left' || VARIANTS[index].photo === 'rail' ? 'left' : VARIANTS[index].photo === 'right' ? 'right' : 'center',
    photoSize: VARIANTS[index].photo === 'rail' || seed.collection === 'portrait' ? 'lg' : 'md',
    sectionSpacing: seed.collection === 'luxury' || seed.collection === 'scandi' ? 'relaxed' : 'compact',
    borderStyle: seed.collection === 'scandi' || seed.collection === 'typography' ? 'none' : seed.collection === 'heritage' ? 'double' : 'solid',
    dividerStyle: VARIANTS[index].chrome === 'quiet' ? 'none' : VARIANTS[index].chrome === 'index' ? 'dots' : 'line',
    showPhoto: true,
    showDecorations: VARIANTS[index].ornament !== 'none',
    backgroundMotif: seed.motif,
    pageMargin: seed.pad,
  };
}

export const STUDIO_DESIGNS: StudioDesign[] = COLLECTIONS.flatMap((seed, collectionIndex) =>
  VARIANTS.map((variant, index) => {
    const primary = uniquePrimary(collectionIndex * 5 + index + 3);
    return {
      id: `studio-${seed.collection}-${index + 1}`,
      name: seed.names[index] ?? seed.collection,
      blurb: `${seed.names[index]} uses a ${variant.header} header, ${variant.chrome} sections, and a ${variant.photo} photograph.`,
      collection: seed.collection,
      categoryKey: seed.categoryKey,
      free: index === 0,
      ...variant,
      motif: seed.motif,
      pad: seed.pad,
      theme: themeFor(seed, index, primary),
    };
  }),
);

export const STUDIO_BY_ID = new Map(STUDIO_DESIGNS.map((design) => [design.id, design]));

export const DESIGN_PRESETS: Array<{ id: string; labelKey: TranslationKey; patch: Partial<ThemeSettings> }> = [
  { id: 'royal-gold', labelKey: 'preset.royalGold', patch: { primaryColor: '#7a1f2b', secondaryColor: '#c6a15b', backgroundColor: '#fff6ea', textColor: '#2c2118', borderColor: '#7a1f2b', headingFont: 'Cinzel', fontFamily: 'EB Garamond', backgroundMotif: 'heritage' } },
  { id: 'ivory', labelKey: 'preset.ivory', patch: { primaryColor: '#8c6239', secondaryColor: '#d7c4a3', backgroundColor: '#fbf7f0', textColor: '#2a241c', borderColor: '#d7c4a3', headingFont: 'Playfair Display', fontFamily: 'Libre Baskerville', backgroundMotif: 'paper' } },
  { id: 'emerald', labelKey: 'preset.emerald', patch: { primaryColor: '#1e7a4a', secondaryColor: '#d7b15e', backgroundColor: '#f4f8f2', textColor: '#163024', borderColor: '#1e7a4a', headingFont: 'Fraunces', fontFamily: 'Source Sans 3', backgroundMotif: 'floral' } },
  { id: 'burgundy', labelKey: 'preset.burgundy', patch: { primaryColor: '#6e1224', secondaryColor: '#c6a15b', backgroundColor: '#fff8f4', textColor: '#2a120f', borderColor: '#6e1224', headingFont: 'Playfair Display', fontFamily: 'Libre Baskerville', backgroundMotif: 'heritage' } },
  { id: 'black-champagne', labelKey: 'preset.blackChampagne', patch: { primaryColor: '#d4b483', secondaryColor: '#f4ead7', backgroundColor: '#14110e', textColor: '#f4ead7', borderColor: '#d4b483', headingFont: 'Cinzel', fontFamily: 'Cormorant Garamond', backgroundMotif: 'solid' } },
  { id: 'dusty-rose', labelKey: 'preset.dustyRose', patch: { primaryColor: '#a85d6a', secondaryColor: '#e7cfc8', backgroundColor: '#fbf6f4', textColor: '#3a2a2a', borderColor: '#e7cfc8', headingFont: 'Lora', fontFamily: 'Source Sans 3', backgroundMotif: 'gradient' } },
  { id: 'sage', labelKey: 'preset.sage', patch: { primaryColor: '#4f6f56', secondaryColor: '#c5d2c0', backgroundColor: '#f4f7f2', textColor: '#1d2a22', borderColor: '#4f6f56', headingFont: 'Fraunces', fontFamily: 'Source Sans 3', backgroundMotif: 'floral' } },
  { id: 'navy-silver', labelKey: 'preset.navySilver', patch: { primaryColor: '#1e3a5f', secondaryColor: '#c5ced6', backgroundColor: '#f7f5f2', textColor: '#1c2430', borderColor: '#1e3a5f', headingFont: 'Outfit', fontFamily: 'Source Sans 3', backgroundMotif: 'solid' } },
];

export const FONT_PAIRS: Array<{ id: string; label: string; heading: string; body: string }> = [
  { id: 'editorial', label: 'Editorial serif', heading: 'Playfair Display', body: 'Libre Baskerville' },
  { id: 'couture', label: 'Couture', heading: 'Cormorant Garamond', body: 'Lora' },
  { id: 'modern', label: 'Modern sans', heading: 'Outfit', body: 'Inter' },
  { id: 'heritage', label: 'Heritage', heading: 'Cinzel', body: 'EB Garamond' },
  { id: 'devanagari', label: 'Devanagari', heading: 'Tiro Devanagari Hindi', body: 'Mukta' },
  { id: 'display', label: 'Display', heading: 'Fraunces', body: 'Source Sans 3' },
];
