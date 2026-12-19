import type { Lang } from "@/i18n/types";
import { chocolateVarieties } from "@/i18n/chocolateVarieties";

const ChocolateVarietiesSection = ({ lang = "lv" }: { lang?: Lang }) => {
  const t = chocolateVarieties[lang];
  return (
    <section id="izmantota-sokolade" lang={lang} dir={["ar", "ur", "fa", "he"].includes(lang) ? "rtl" : undefined} className="py-14 md:py-20 bg-background" aria-labelledby="chocolate-varieties-heading">
      <div className="container mx-auto max-w-5xl">
        <h2 id="chocolate-varieties-heading" className="text-2xl md:text-3xl font-bold text-center mb-10">{t.heading}</h2>
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {(["Belcolade", "Callebaut"] as const).map((brand) => (
            <div key={brand} className="border-t border-primary/40 pt-6 text-center">
              <h3 className="text-xl md:text-2xl font-semibold text-primary mb-3" dir="ltr">{brand}</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{brand === "Belcolade" ? t.belcolade : t.callebaut}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ChocolateVarietiesSection;