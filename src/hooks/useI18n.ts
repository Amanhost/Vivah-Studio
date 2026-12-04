import { translate } from '@/i18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import type { Language } from '@/types/language';

export function useI18n() {
  const language = useBiodataStore((state) => state.language);
  const setLanguage = useBiodataStore((state) => state.setLanguage);
  return {
    language,
    setLanguage: (next: Language) => setLanguage(next),
    t: (key: string) => translate(language, key),
  };
}
