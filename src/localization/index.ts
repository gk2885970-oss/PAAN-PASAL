import { en, type TranslationKeys } from './en';
import { ne } from './ne';

export type Language = 'en' | 'ne';

const dictionaries: Record<Language, TranslationKeys> = { en, ne };

export function t(lang: Language, key: keyof TranslationKeys): string {
  return dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
}

export { en, ne };
export type { TranslationKeys };
