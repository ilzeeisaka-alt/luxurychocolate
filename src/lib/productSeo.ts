export const PRODUCT_SITE_URL = "https://luxurychocolate.lv";

export interface SeoProduct {
  id?: string;
  slug: string;
  name: string;
  name_i18n?: unknown;
  short_description?: string | null;
  short_description_i18n?: unknown;
  description?: string | null;
  description_i18n?: unknown;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_title_i18n?: unknown;
  seo_description_i18n?: unknown;
  price_cents?: number;
  currency?: string;
  in_stock?: boolean;
}

export function localizedSeoValue(values: unknown, lang: string): string {
  if (!values || typeof values !== "object") return "";
  const value = (values as Record<string, unknown>)[lang];
  return typeof value === "string" ? value.trim() : "";
}

export function plainProductText(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
}

function shorten(value: string, limit: number): string {
  if (value.length <= limit) return value;
  const part = value.slice(0, limit - 1);
  const space = part.lastIndexOf(" ");
  return `${(space > limit / 2 ? part.slice(0, space) : part).replace(/[\s,;:.-]+$/, "")}…`;
}

export function productSeo(product: SeoProduct, lang = "lv") {
  const name = localizedSeoValue(product.name_i18n, lang) || (lang !== "lv" ? localizedSeoValue(product.name_i18n, "en") : "") || product.name;
  const customTitle = localizedSeoValue(product.seo_title_i18n, lang) || (lang === "lv" ? product.seo_title?.trim() : "");
  const customDescription = localizedSeoValue(product.seo_description_i18n, lang) || (lang === "lv" ? product.seo_description?.trim() : "");
  const cleanName = plainProductText(name);
  const branded = `${cleanName} — Luxury Chocolate`;
  const title = customTitle || (branded.length <= 70 ? branded : shorten(cleanName, 70));
  const source = localizedSeoValue(product.short_description_i18n, lang) || localizedSeoValue(product.description_i18n, lang)
    || (lang !== "lv" ? localizedSeoValue(product.short_description_i18n, "en") || localizedSeoValue(product.description_i18n, "en") : "")
    || product.short_description || product.description || cleanName;
  const description = customDescription || shorten(plainProductText(source), 155);
  const path = `/veikals/${product.slug}`;
  return { title, description, name, path, url: `${PRODUCT_SITE_URL}${path}` };
}

export function productStructuredData(product: SeoProduct, lang = "lv", images: string[] = []) {
  const seo = productSeo(product, lang);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${seo.url}#product`,
    name: seo.name,
    description: seo.description,
    url: seo.url,
    ...(product.id ? { sku: product.id } : {}),
    ...(images.length ? { image: images } : {}),
    brand: { "@type": "Brand", name: "Luxury Chocolate" },
    ...(typeof product.price_cents === "number" ? {
      offers: {
        "@type": "Offer",
        url: seo.url,
        price: (product.price_cents / 100).toFixed(2),
        priceCurrency: product.currency || "EUR",
        availability: product.in_stock ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
        seller: { "@id": `${PRODUCT_SITE_URL}/#organization` },
      },
    } : {}),
  };
}