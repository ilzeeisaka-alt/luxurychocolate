// Generated homepage/interface translations for languages that have no hand-written copy.
// Each src/i18n/auto/<lang>.json maps a hash of the source string to its translation and is
// loaded only for the language being viewed.
type Dictionary = Record<string, string>;

const loaders = import.meta.glob<{ default: Dictionary }>("./auto/*.json");
const dictionaries: Record<string, Dictionary> = {};
const pending: Record<string, Promise<void>> = {};
const cache = new WeakMap<object, Map<string, unknown>>();

/** Stable 53-bit string hash (cyrb53) in base 36; the generator script uses the same function. */
export function autoKey(source: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < source.length; i++) {
    const ch = source.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const loaderFor = (lang: string) => loaders[`./auto/${lang}.json`];

/** True when nothing (more) has to be fetched before rendering this language. */
export function isAutoDictionaryReady(lang: string): boolean {
  return !loaderFor(lang) || lang in dictionaries;
}

export function loadAutoDictionary(lang: string): Promise<void> {
  const loader = loaderFor(lang);
  if (!loader || lang in dictionaries) return Promise.resolve();
  pending[lang] ??= loader()
    .then((mod) => { dictionaries[lang] = mod.default; })
    .catch(() => { dictionaries[lang] = {}; });
  return pending[lang];
}

/** Test and tooling hook. */
export function registerAutoDictionary(lang: string, dictionary: Dictionary) {
  dictionaries[lang] = dictionary;
}

function remember(lang: string, source: string) {
  if (!import.meta.env.DEV || typeof window === "undefined") return;
  const store = ((window as unknown as { __autoTSeen?: Record<string, Set<string>> }).__autoTSeen ??= {});
  (store[lang] ??= new Set()).add(source);
}

const isPlain = (v: unknown): v is Record<string, unknown> => {
  if (!v || typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};

function walk(value: unknown, lang: string, dictionary: Dictionary | undefined): unknown {
  if (typeof value === "string") {
    remember(lang, value);
    return dictionary?.[autoKey(value)] ?? value;
  }
  if (Array.isArray(value)) return value.map((v) => walk(v, lang, dictionary));
  if (isPlain(value)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value)) out[k] = walk(value[k], lang, dictionary);
    return out;
  }
  return value;
}

/**
 * Returns `source` (a string, or any nested structure of strings) in `lang` using that language's
 * generated dictionary. Untranslated strings, functions and non-plain objects are returned as-is.
 */
export function autoT<T>(source: T, lang: string): T {
  const dictionary = dictionaries[lang];
  if (source && typeof source === "object") {
    if (!dictionary) return walk(source, lang, undefined) && source;
    let perLang = cache.get(source as object);
    if (!perLang) cache.set(source as object, (perLang = new Map()));
    if (!perLang.has(lang)) perLang.set(lang, walk(source, lang, dictionary));
    return perLang.get(lang) as T;
  }
  return walk(source, lang, dictionary) as T;
}
