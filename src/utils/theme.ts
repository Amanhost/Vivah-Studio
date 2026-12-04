import type { ThemeSettings } from '@/types/theme';
import { DEVANAGARI_FONTS } from '@/types/theme';
import { containsArabic, containsDevanagari } from '@/utils/text';

export function fontFor(text: string, preferred: string): string {
  if (containsArabic(text)) return '"Noto Naskh Arabic", "Noto Sans Devanagari", serif';
  if (containsDevanagari(text)) {
    const primary = DEVANAGARI_FONTS.has(preferred) ? preferred : 'Noto Sans Devanagari';
    return `"${primary}", "Noto Sans Devanagari", sans-serif`;
  }
  return `"${preferred}", "Noto Sans Devanagari", sans-serif`;
}

export function resolveTheme(base: ThemeSettings, overrides: Partial<ThemeSettings>): ThemeSettings {
  return { ...base, ...overrides };
}
