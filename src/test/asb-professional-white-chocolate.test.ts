import { expect, it } from "vitest";

const sourceSlug = "baltas-sokolades-tafelites-kafijai-maisina-power-beauty-studio-logo-7g";
const asbSlug = "baltas-sokolades-tafelites-kafijai-maisina-asb-professional-logo-7g";

async function getProducts() {
  const env = import.meta.env;
  const response = await fetch(
    `${env.VITE_SUPABASE_URL}/rest/v1/products?slug=in.(${sourceSlug},${asbSlug})&select=slug,price_cents,category_id,weight_grams,published,name_i18n,short_description_i18n,description_i18n,seo_title_i18n,seo_description_i18n,metadata`,
    { headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY } },
  );
  expect(response.ok).toBe(true);
  return response.json();
}

it("keeps the Power & Beauty Studio price and category for the ASB copy", async () => {
  const rows = await getProducts();
  const source = rows.find((row: { slug: string }) => row.slug === sourceSlug);
  const copy = rows.find((row: { slug: string }) => row.slug === asbSlug);
  expect(source).toBeDefined();
  expect(copy).toMatchObject({
    price_cents: 242,
    category_id: source.category_id,
    published: true,
  });
});

it("publishes the selected 7 g white-chocolate specification with complete English content", async () => {
  const rows = await getProducts();
  const copy = rows.find((row: { slug: string }) => row.slug === asbSlug);
  expect(copy).toMatchObject({ weight_grams: 7 });
  expect(copy.metadata).toMatchObject({ chocolate_type: "white", logo_brand: "ASB Professional" });
  expect(copy.name_i18n.en).toContain("ASB Professional");
  expect(copy.name_i18n.en).toContain("7 g");
  expect(copy.short_description_i18n.en).toContain("7 g");
  expect(copy.description_i18n.en).toContain("white chocolate");
  expect(copy.seo_title_i18n.en).toContain("ASB Professional");
  expect(copy.seo_description_i18n.en).toContain("7 g");
});

it("displays ASB Professional as the third product in its category", async () => {
  const env = import.meta.env;
  const response = await fetch(
    `${env.VITE_SUPABASE_URL}/rest/v1/products?category_id=eq.74aed29f-e0fd-4267-911a-00d7a85768aa&published=eq.true&select=slug,sort_order&order=sort_order.asc,created_at.asc&limit=3`,
    { headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY } },
  );
  expect(response.ok).toBe(true);
  const rows = await response.json();
  expect(rows.map((row: { slug: string }) => row.slug)).toEqual([
    "tumsas-piena-sokolades-izvele-apdrukai-personalizeta-reklamas-sokolade",
    "sagatavosana-sokolades-razosanai-personalizeta-reklamas-sokolade",
    asbSlug,
  ]);
  expect(rows[2].sort_order).toBe(2);
});
