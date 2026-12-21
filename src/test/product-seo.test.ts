import { describe, expect, it } from "vitest";
import { productSeo, productStructuredData } from "../lib/productSeo";
import { renderProductHtml, MAX_PRODUCT_PAGES } from "../../scripts/productSeoHtml";

const product = { id: "medal", slug: "sokolades-medala", name: "Šokolādes medaļa - karināma, 8 cm, 8 mm", short_description: "Diametrs 8 cm, biezums 8 mm.", price_cents: 1210, currency: "EUR", in_stock: true };

describe("Product SEO", () => {
  it("provides separate nonempty default TITLE and META for every product", () => {
    const seo = productSeo(product);
    expect(seo.title).toBe("Šokolādes medaļa - karināma, 8 cm, 8 mm — Luxury Chocolate");
    expect(seo.description).toBe("Diametrs 8 cm, biezums 8 mm.");
    expect(productSeo({ name: "Laimes cepumi", slug: "cepumi" }).description).toBe("Laimes cepumi");
  });
  it("uses administrator TITLE and META verbatim instead of changing product name", () => {
    const seo = productSeo({ ...product, seo_title: "Medaļas jubilejai", seo_description: "Balta šokolāde ar personalizētu uzdruku." });
    expect(seo.title).toBe("Medaļas jubilejai");
    expect(seo.description).toBe("Balta šokolāde ar personalizētu uzdruku.");
    expect(seo.name).toBe(product.name);
  });
  it("uses language-specific overrides and translated automatic fallback", () => {
    const p = { ...product, seo_title: "Latviešu TITLE", name_i18n: { en: "Chocolate medal" }, short_description_i18n: { en: "8 cm diameter, 8 mm thick." }, seo_title_i18n: { en: "Personalised chocolate medal" }, seo_description_i18n: { en: "White chocolate anniversary medals." } };
    expect(productSeo(p, "en").title).toBe("Personalised chocolate medal");
    expect(productSeo(p, "en").description).toBe("White chocolate anniversary medals.");
    expect(productSeo({ ...p, seo_title_i18n: {}, seo_description_i18n: {} }, "en").title).toBe("Chocolate medal — Luxury Chocolate");
  });
  it("uses the real product price and self-referencing URL, never invented ratings", () => {
    const schema = productStructuredData(product, "lv", ["https://example.org/medal.png"]);
    expect(schema.offers?.price).toBe("12.10");
    expect(schema.offers?.url).toBe("https://luxurychocolate.lv/veikals/sokolades-medala");
    expect(schema).not.toHaveProperty("aggregateRating");
  });
  it("makes product TITLE, META and actual product content readable without JavaScript", () => {
    const html = renderProductHtml('<html><head><title>Old</title><meta name="description" content="Old"></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>', product);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.title).toBe(productSeo(product).title);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("Diametrs 8 cm, biezums 8 mm.");
    expect(doc.body.textContent).toContain(product.name);
    expect(JSON.parse(doc.querySelector("#product-schema")?.textContent || "{}").offers.price).toBe("12.10");
    expect(doc.querySelectorAll("title")).toHaveLength(1);
  });
  it("escapes public product data and bounds generated pages below hosting limits", () => {
    const html = renderProductHtml('<head></head><div id="root"></div>', { ...product, name: '</script><img src=x onerror="alert(1)">' });
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("img[onerror]")).toBeNull();
    expect(MAX_PRODUCT_PAGES).toBeLessThan(50000);
  });
  it("renders saved Latvian SEO translations in the published HTML snapshot", () => {
    const translated = { ...product, seo_title_i18n: { lv: "Personalizētas šokolādes medaļas" }, seo_description_i18n: { lv: "Šokolādes medaļas ar klienta logo svētkiem." } };
    const html = renderProductHtml('<head><title>Old</title></head><div id="root"></div>', translated);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.title).toBe(translated.seo_title_i18n.lv);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(translated.seo_description_i18n.lv);
  });
});