import type { Lang } from "@/i18n/types";
const labels: Partial<Record<Lang, string>> = {
  lv: "Katru dienu 00:00–24:00",
  ru: "Ежедневно 00:00–24:00",
  et: "Iga päev 00:00–24:00",
  lt: "Kasdien 00:00–24:00",
  de: "Täglich 00:00–24:00",
};
export const openingHoursLabel = (lang: Lang) => labels[lang] ?? "Every day 00:00–24:00";
