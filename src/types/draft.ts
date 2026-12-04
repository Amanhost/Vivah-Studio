import type { Biodata, SectionId } from './biodata';
import type { ThemeSettings } from './theme';
import type { Language } from './language';

export interface Draft {
  id: string;
  name: string;
  biodata: Biodata;
  templateId: string;
  themeOverrides: Partial<ThemeSettings>;
  language: Language;
  hiddenSections: SectionId[];
  sectionOrder: SectionId[];
  step: number;
  createdAt: string;
  updatedAt: string;
}

export interface DraftSummary {
  id: string;
  name: string;
  templateId: string;
  updatedAt: string;
  createdAt: string;
  fullName: string;
}
