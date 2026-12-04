import type { ComponentType } from 'react';
import type { ThemeSettings } from '@/types/theme';
import type { TranslationKey } from '@/i18n';
import { isTemplateActive } from '@/services/admin';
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
import { ClassicElegantTemplate } from '@/templates/ClassicElegant/ClassicElegantTemplate';
import { FloralTemplate } from '@/templates/Floral/FloralTemplate';
import { HinduTemplate } from '@/templates/Hindu/HinduTemplate';
import { ModernMinimalTemplate } from '@/templates/ModernMinimal/ModernMinimalTemplate';
import { MuslimTemplate } from '@/templates/Muslim/MuslimTemplate';
import { PhotoFocusedTemplate } from '@/templates/PhotoFocused/PhotoFocusedTemplate';
import { ProfessionalTemplate } from '@/templates/Professional/ProfessionalTemplate';
import { RegionalTemplate } from '@/templates/Regional/RegionalTemplate';
import { RoyalGoldTemplate } from '@/templates/RoyalGold/RoyalGoldTemplate';
import { SimpleTemplate } from '@/templates/Simple/SimpleTemplate';
import { TraditionalTemplate } from '@/templates/Traditional/TraditionalTemplate';
import { TwoColumnTemplate } from '@/templates/TwoColumn/TwoColumnTemplate';
import type { TemplateProps } from '@/templates/types';
import { GALLERY_STYLES } from '@/templates/gallery/galleryStyles';
import { GallerySheet } from '@/templates/gallery/GallerySheet';
import { STUDIO_DESIGNS } from '@/templates/studio/catalog';
import { StudioSheet } from '@/templates/studio/StudioSheet';

export interface TemplateDefinition {
  id: string;
  nameKey?: TranslationKey;
  descriptionKey?: TranslationKey;
  /** Original display name for studio designs. */
  label?: string;
  blurb?: string;
  categoryKey: TranslationKey;
  supportsPhotoPosition: boolean;
  defaultTheme: ThemeSettings;
  Component: ComponentType<TemplateProps>;
  thumbnail?: 'live' | 'swatch';
}

export function templateTitle(template: TemplateDefinition, translate: (key: string) => string): string {
  if (template.label) return template.label;
  return template.nameKey ? translate(template.nameKey) : template.id;
}

export function templateBlurb(template: TemplateDefinition, translate: (key: string) => string): string {
  if (template.blurb) return template.blurb;
  return template.descriptionKey ? translate(template.descriptionKey) : '';
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'traditional',
    nameKey: 'template.traditional.name',
    descriptionKey: 'template.traditional.description',
    categoryKey: 'category.traditional',
    supportsPhotoPosition: false,
    defaultTheme: traditionalTheme,
    Component: TraditionalTemplate,
  },
  {
    id: 'minimal',
    nameKey: 'template.minimal.name',
    descriptionKey: 'template.minimal.description',
    categoryKey: 'category.modern',
    supportsPhotoPosition: true,
    defaultTheme: minimalTheme,
    Component: ModernMinimalTemplate,
  },
  {
    id: 'royal',
    nameKey: 'template.royal.name',
    descriptionKey: 'template.royal.description',
    categoryKey: 'category.premium',
    supportsPhotoPosition: false,
    defaultTheme: royalTheme,
    Component: RoyalGoldTemplate,
  },
  {
    id: 'classic',
    nameKey: 'template.classic.name',
    descriptionKey: 'template.classic.description',
    categoryKey: 'category.traditional',
    supportsPhotoPosition: true,
    defaultTheme: classicTheme,
    Component: ClassicElegantTemplate,
  },
  {
    id: 'floral',
    nameKey: 'template.floral.name',
    descriptionKey: 'template.floral.description',
    categoryKey: 'category.premium',
    supportsPhotoPosition: false,
    defaultTheme: floralTheme,
    Component: FloralTemplate,
  },
  {
    id: 'professional',
    nameKey: 'template.professional.name',
    descriptionKey: 'template.professional.description',
    categoryKey: 'category.modern',
    supportsPhotoPosition: true,
    defaultTheme: professionalTheme,
    Component: ProfessionalTemplate,
  },
  {
    id: 'simple',
    nameKey: 'template.simple.name',
    descriptionKey: 'template.simple.description',
    categoryKey: 'category.modern',
    supportsPhotoPosition: true,
    defaultTheme: simpleTheme,
    Component: SimpleTemplate,
  },
  {
    id: 'columns',
    nameKey: 'template.columns.name',
    descriptionKey: 'template.columns.description',
    categoryKey: 'category.modern',
    supportsPhotoPosition: false,
    defaultTheme: columnsTheme,
    Component: TwoColumnTemplate,
  },
  {
    id: 'hindu',
    nameKey: 'template.hindu.name',
    descriptionKey: 'template.hindu.description',
    categoryKey: 'category.traditional',
    supportsPhotoPosition: false,
    defaultTheme: hinduTheme,
    Component: HinduTemplate,
  },
  {
    id: 'muslim',
    nameKey: 'template.muslim.name',
    descriptionKey: 'template.muslim.description',
    categoryKey: 'category.traditional',
    supportsPhotoPosition: false,
    defaultTheme: muslimTheme,
    Component: MuslimTemplate,
  },
  {
    id: 'regional',
    nameKey: 'template.regional.name',
    descriptionKey: 'template.regional.description',
    categoryKey: 'category.regional',
    supportsPhotoPosition: false,
    defaultTheme: regionalTheme,
    Component: RegionalTemplate,
  },
  {
    id: 'photo',
    nameKey: 'template.photo.name',
    descriptionKey: 'template.photo.description',
    categoryKey: 'category.photo',
    supportsPhotoPosition: false,
    defaultTheme: photoTheme,
    Component: PhotoFocusedTemplate,
  },
  ...GALLERY_STYLES.map((style) => ({
    id: style.id,
    nameKey: style.nameKey,
    descriptionKey: style.descriptionKey,
    categoryKey: style.categoryKey,
    supportsPhotoPosition: false,
    defaultTheme: style.theme,
    Component: function GalleryTemplate(props: TemplateProps) {
      return <GallerySheet {...props} style={style} />;
    },
  })),
  ...STUDIO_DESIGNS.map((design) => ({
    id: design.id,
    label: design.name,
    blurb: design.blurb,
    categoryKey: design.categoryKey,
    supportsPhotoPosition: true,
    defaultTheme: design.theme,
    thumbnail: 'swatch' as const,
    Component: function StudioTemplate(props: TemplateProps) {
      return <StudioSheet {...props} design={design} />;
    },
  })),
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

export function activeTemplates(): TemplateDefinition[] {
  return TEMPLATES.filter((template) => isTemplateActive(template.id));
}

const PREMIUM_TEMPLATE_IDS = new Set([
  'royal',
  'floral',
  'professional',
  'columns',
  'hindu',
  'muslim',
  'regional',
  'photo',
  ...GALLERY_STYLES.map((style) => style.id),
  ...STUDIO_DESIGNS.filter((design) => !design.free).map((design) => design.id),
]);

export function isPremiumTemplate(id: string): boolean {
  return PREMIUM_TEMPLATE_IDS.has(id);
}

export function premiumTemplates(): TemplateDefinition[] {
  return activeTemplates().filter((template) => isPremiumTemplate(template.id));
}
