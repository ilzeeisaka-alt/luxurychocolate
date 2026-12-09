/** Product weight is stored in grams; every customer-facing screen shows it in kilograms. */
const weightLocale = (lang: string) =>
  lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : lang === "et" ? "et-EE" : "lv-LV";

export const formatWeightKg = (grams: number | null | undefined, lang = "lv"): string => {
  if (!grams || grams <= 0) return "";
  const value = (grams / 1000).toLocaleString(weightLocale(lang), {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
  return `${value} kg`;
};
