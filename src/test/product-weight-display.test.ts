import { describe, expect, it } from "vitest";
import { formatWeightKg } from "../lib/weight";
import { uiStrings } from "../i18n/uiStrings";

describe("Customer-facing weight is shown in kilograms", () => {
  it("converts the stored grams into kg", () => {
    expect(formatWeightKg(7, "lv")).toBe("0,007 kg");
    expect(formatWeightKg(7, "en")).toBe("0.007 kg");
    expect(formatWeightKg(250, "ru")).toBe("0,25 kg");
    expect(formatWeightKg(10000, "lv")).toBe("10 kg");
  });

  it("shows nothing when a product has no weight", () => {
    expect(formatWeightKg(null, "lv")).toBe("");
    expect(formatWeightKg(0, "lv")).toBe("");
  });

  it("labels the weight in the main shop languages", () => {
    expect(uiStrings.lv.weight).toBe("Svars");
    expect(uiStrings.en.weight).toBe("Weight");
    expect(uiStrings.ru.weight).toBe("Вес");
    expect(uiStrings.et.weight).toBe("Kaal");
  });
});
