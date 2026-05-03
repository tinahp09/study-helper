import { en, TranslationKeys } from "./en";
import { fa } from "./fa";

export type Language = "en" | "fa";

export const translations: Record<Language, TranslationKeys> = { en, fa };

export function t(key: string, lang: Language, params?: Record<string, string | number>): string {
  const keys = key.split(".");
  let value: any = translations[lang];

  for (const k of keys) {
    value = value?.[k];
    if (value === undefined) return key;
  }

  if (typeof value !== "string") return key;

  if (params) {
    return Object.entries(params).reduce(
      (str, [k, v]) => str.replace(`{{${k}}}`, String(v)),
      value
    );
  }

  return value;
}

export { en, fa };
export type { TranslationKeys };