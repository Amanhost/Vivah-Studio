import type { Language } from '@/types/language';
import { en, type TranslationKey } from './en';
import { hi } from './hi';
import { mr } from './mr';

const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, hi, mr };

export function translate(language: Language, key: string): string {
  const table = dictionaries[language];
  if (Object.prototype.hasOwnProperty.call(table, key)) {
    return table[key as TranslationKey];
  }
  if (Object.prototype.hasOwnProperty.call(en, key)) {
    return en[key as TranslationKey];
  }
  return key;
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, token: string) => String(vars[token] ?? ''));
}

export type { TranslationKey };
