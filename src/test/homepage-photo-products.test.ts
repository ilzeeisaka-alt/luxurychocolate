import { describe, expect, it } from "vitest";
import { homepagePhotoProducts, homepageProductHref } from "@/lib/homepagePhotoProducts";

describe("homepage photo product destinations", () => {
  it("every mapped photo opens a specific product, not a category", () => {
    expect(homepagePhotoProducts.length).toBe(118);
    for (const [image, slug] of homepagePhotoProducts) {
      expect(homepageProductHref(image)).toBe(`/veikals/${slug}`);
      expect(slug).not.toContain("?");
    }
  });

  it("keeps the selected language when opening a product", () => {
    const image = homepagePhotoProducts[0]?.[0];
    expect(image).toBeDefined();
    if (!image) throw new Error("Missing photo mapping");
    expect(homepageProductHref(image, "en")).toBe(`${homepageProductHref(image)}?lang=en`);
    expect(homepageProductHref(image, "ru")).toBe(`${homepageProductHref(image)}?lang=ru`);
  });

  it("never invents a product link for an unknown photo", () => {
    expect(homepageProductHref("unknown-photo.jpg")).toBeUndefined();
  });

  it("all photo destinations are published products", async () => {
    const slugs = [...new Set(homepagePhotoProducts.map(([, slug]) => slug))];
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/products?select=slug&published=eq.true&slug=in.(${slugs.join(",")})`, {
      headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
    });
    expect(response.ok).toBe(true);
    const products: Array<{ slug: string }> = await response.json();
    expect(products.map((product) => product.slug).sort()).toEqual([...slugs].sort());
  });
});