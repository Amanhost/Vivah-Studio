import type { Language } from '@/types/language';
import type { ThemeSettings } from '@/types/theme';
import type { BiodataView } from '@/view/buildViewModel';

export interface TemplateProps {
  view: BiodataView;
  theme: ThemeSettings;
  language: Language;
}
