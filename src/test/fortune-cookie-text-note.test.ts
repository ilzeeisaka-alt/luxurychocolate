import { describe, expect, it } from "vitest";
import {
  FORTUNE_COOKIE_EMAIL,
  fortuneCookieTextNote,
  isFortuneCookieProduct,
} from "../lib/fortuneCookies";

describe("Fortune cookie custom text information", () => {
  it("tells customers they can send completely any texts by email", () => {
    const lv = fortuneCookieTextNote("lv");
    expect(lv.body).toContain("pilnīgi jebkurus");
    expect(lv.body).toContain(FORTUNE_COOKIE_EMAIL);
    expect(fortuneCookieTextNote("en").body).toContain("Send your texts");
    expect(fortuneCookieTextNote("ru").body).toContain(FORTUNE_COOKIE_EMAIL);
    // Unsupported languages fall back to the English note.
    expect(fortuneCookieTextNote("de").body).toContain(FORTUNE_COOKIE_EMAIL);
  });

  it("shows the note for every cookie product in the cookie categories", () => {
    expect(
      isFortuneCookieProduct({
        slug: "laimes-cepums-6-cm-maisina-ar-lentiti-laimes-c",
        name: "Laimes Cepums 6 cm Maisiņā ar Lentīti",
        categorySlug: "laimes-cepumi",
      })
    ).toBe(true);
    expect(
      isFortuneCookieProduct({
        slug: "9-gab-laimes-cepumu-kaste-laimes-c",
        name: "9 gab Laimes Cepumu Kaste",
        categorySlug: "laimes-cepumi",
      })
    ).toBe(true);
    expect(
      isFortuneCookieProduct({
        slug: "sokolades-laimes-pakavs-maisina-ar-lentiti",
        name: "Šokolādes Laimes Pakavs maisiņā ar lentīti",
        categorySlug: "sokolades-laimes-pakavs",
      })
    ).toBe(true);
  });

  it("shows the note for cookie products listed outside the cookie categories", () => {
    expect(
      isFortuneCookieProduct({
        slug: "laimes-cepumi-maisinos-ar-lentitem-250-gab",
        name: "Laimes cepumi maisiņos ar lentītēm (250 gab)",
        categorySlug: "personalizeta-reklamas-sokolade",
      })
    ).toBe(true);
  });

  it("does not show the note for services sold next to the cookies", () => {
    expect(
      isFortuneCookieProduct({
        slug: "sagatavosana-sokolades-razosanai-laimes-cepumi",
        name: "Sagatavošana šokolādes ražošanai",
        categorySlug: "laimes-cepumi",
      })
    ).toBe(false);
    expect(
      isFortuneCookieProduct({
        slug: "tumsas-piena-sokolades-izvele-apdrukai-laimes-cepumi",
        name: "Tumšās un piena šokolādes izvēle apdrukai",
        categorySlug: "laimes-cepumi",
      })
    ).toBe(false);
    expect(
      isFortuneCookieProduct({
        slug: "50-prieksmaksa-laimes-cepumi",
        name: "50% priekšapmaksa",
        categorySlug: "laimes-cepumi",
      })
    ).toBe(false);
    expect(
      isFortuneCookieProduct({
        slug: "sokolades-medala",
        name: "Šokolādes medaļa - karināma",
        categorySlug: "lc-chocolate-medals",
      })
    ).toBe(false);
  });
});
