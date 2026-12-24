/** App-wide language helpers. English ("en") is the default language. */
export type Lang = "ne" | "en";

export const DEFAULT_LANG: Lang = "en";

/** localStorage key for the visitor's language preference. */
export const LANG_STORAGE_KEY = "pp.lang";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/** Convert Latin digits to Devanagari digits when the active language is Nepali. */
export function localizeDigits(value: string | number, lang: Lang): string {
  const text = String(value);
  if (lang !== "ne") return text;
  return text.replace(/[0-9]/g, (digit) => NE_DIGITS[Number(digit)]);
}

/** Zero-padded counters (01 / 30 or ०१ / ३०). */
export function padNumber(value: number, lang: Lang, width = 2): string {
  return localizeDigits(String(value).padStart(width, "0"), lang);
}

export function isLang(value: string | null | undefined): value is Lang {
  return value === "ne" || value === "en";
}

/** Choose the Nepali or English value for the active language. */
export function pick<T>(lang: Lang, ne: T, en: T): T {
  return lang === "ne" ? ne : en;
}
