import type { Lang } from "./types";
import { autoT } from "./autoTranslate";

export const ALL_LANGS: Lang[] = [
  "lv", "en", "ru", "et", "lt", "sv", "no", "fi", "da", "de", "fr", "it", "es", "ar", "nl", "pl", "cs", "pt",
  "el", "tr", "hu", "ro", "bg", "hr", "sk", "sl", "uk", "sr", "bs", "mk", "sq", "is",
  "zh", "ja", "ko", "hi", "bn", "ur", "fa", "he", "th", "vi",
  "id", "ms", "tl", "sw", "am", "ka", "az", "kk", "hy", "be",
  "ta", "km", "mn",
];

// Completes a partial language map. A language that has no copy of its own (missing, or merely
// pointing at the English entry) reads the English entry through that language's generated
// dictionary, so it shows English only until its dictionary is loaded or where no translation exists.
export function expandLangs<T>(map: Partial<Record<Lang, T>> & { en: T }): Record<Lang, T> {
  const result = { ...map } as Record<Lang, T>;
  for (const l of ALL_LANGS) {
    if (l === "en" || l === "lv") continue;
    if (l in result && result[l] !== map.en) continue;
    Object.defineProperty(result, l, {
      enumerable: true,
      configurable: true,
      get: () => autoT(map.en, l),
      // Hand-written copy assigned later replaces the generated one.
      set: (value: T) => {
        Object.defineProperty(result, l, { enumerable: true, configurable: true, writable: true, value });
      },
    });
  }
  return result;
}
