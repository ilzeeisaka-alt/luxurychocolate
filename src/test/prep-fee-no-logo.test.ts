import { describe, expect, it } from "vitest";
import { isPrepFeeProduct } from "../lib/prepFee";

const env = import.meta.env;

describe("Production preparation never gets a logo slot", () => {
  it("recognises the preparation service by id, slug and name", () => {
    expect(isPrepFeeProduct({ id: "006bc6f2-bbb0-4b9e-992f-40b195b641ed" })).toBe(true);
    expect(
      isPrepFeeProduct({
        slug: "sagatavosana-sokolades-razosanai-personalizeta-reklamas-sokolade",
        name: "Sagatavošana šokolādes ražošanai",
      })
    ).toBe(true);
    expect(isPrepFeeProduct({ name: "Sagatavošana šokolādes ražošanai" })).toBe(true);
  });

  it("keeps the logo slot for the products that are actually printed", () => {
    expect(
      isPrepFeeProduct({
        id: "98ec475c-7d1c-4fcc-aa97-2189274462a3",
        slug: "baltas-sokolades-tafelites-kafijai-maisina-asb-professional-logo-7g",
        name: "Baltās šokolādes tāfelītes kafijai maisiņā ar ASB Professional logo, 7 g",
      })
    ).toBe(false);
    expect(
      isPrepFeeProduct({
        slug: "5-4-x-8-6-cm-balta-sokolade-ar-urda-logo-maisina-ar-lentiti",
        name: "5,4 x 8,6 cm Baltā šokolāde ar URDA logo — maisiņā ar lentīti",
      })
    ).toBe(false);
  });

  it("matches the preparation row that is really in the shop", async () => {
    const response = await fetch(
      `${env.VITE_SUPABASE_URL}/rest/v1/products?id=eq.006bc6f2-bbb0-4b9e-992f-40b195b641ed&select=id,slug,name`,
      { headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY } }
    );
    expect(response.ok).toBe(true);
    const rows = await response.json();
    expect(rows).toHaveLength(1);
    expect(isPrepFeeProduct(rows[0])).toBe(true);
  });
});
