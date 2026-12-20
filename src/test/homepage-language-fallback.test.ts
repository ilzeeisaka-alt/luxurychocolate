import { describe, expect, it } from "vitest";
import { expandLangs } from "@/i18n/expandLangs";
import { autoKey, autoT, registerAutoDictionary } from "@/i18n/autoTranslate";
import { heroContent, quickFacts, seoContent, vipGiftContent } from "@/i18n/content";

describe("homepage language fallbacks", () => {
  it.each(["ta", "km", "mn"] as const)("supplies the missing %s homepage content", (lang) => {
    expect(heroContent[lang]).toEqual(heroContent.en);
    expect(quickFacts[lang]).toEqual(quickFacts.en);
    expect(seoContent[lang]).toEqual(seoContent.en);
    expect(vipGiftContent[lang]).toEqual(vipGiftContent.en);
  });
  it.each(["zh", "ta", "sw"] as const)("fills partial section content for %s", (lang) => {
    expect(expandLangs({ lv: { badge: "LV" }, en: { badge: "EN" } })[lang]).toEqual({ badge: "EN" });
  });
  it("reads missing languages through their generated dictionary and keeps hand-written copy", () => {
    registerAutoDictionary("sw", { [autoKey("Get a quote")]: "Pata nukuu", [autoKey("Kontakti")]: "Mawasiliano" });
    const map = expandLangs({ lv: { cta: "Saņemt piedāvājumu", to: "/lv" }, en: { cta: "Get a quote", to: "/en" }, de: { cta: "Angebot", to: "/de" } });
    expect(map.sw).toEqual({ cta: "Pata nukuu", to: "/en" });
    expect(map.de.cta).toBe("Angebot");
    expect(map.lv.cta).toBe("Saņemt piedāvājumu");
    expect(autoT({ contacts: "Kontakti", untranslated: "Rīga" }, "sw")).toEqual({ contacts: "Mawasiliano", untranslated: "Rīga" });
    map.sw = { cta: "Nukuu", to: "/sw" };
    expect(map.sw.cta).toBe("Nukuu");
  });
  it("treats a language that only points at the English entry as untranslated", () => {
    registerAutoDictionary("tl", { [autoKey("Shop")]: "Tindahan" });
    const en = { label: "Shop" };
    expect(expandLangs({ en, tl: en }).tl).toEqual({ label: "Tindahan" });
  });
});
