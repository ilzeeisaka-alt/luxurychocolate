import { Link } from "react-router-dom";
import HomepageProductLink from "@/components/HomepageProductLink";
import { Medal } from "lucide-react";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import videoLv from "@/assets/medals/sokolades-medala-video-lv-v3.mp4.asset.json";
import videoEn from "@/assets/medals/sokolades-medala-video-en-v3.mp4.asset.json";
import posterLv from "@/assets/medals/sokolades-medala-poster-lv.jpg.asset.json";
import posterEn from "@/assets/medals/sokolades-medala-poster-en.jpg.asset.json";
import photoSet from "@/assets/medals/medalas-5-10-15-gadi.webp.asset.json";
import photoDress from "@/assets/medals/medala-15-uz-kleitas.webp.asset.json";
import photoRibbon from "@/assets/medals/medalas-ar-lentitem.webp.asset.json";
import photoPacked from "@/assets/medals/medalas-kaste-iepakotas.webp.asset.json";
import photoBox from "@/assets/medals/medalu-kaste-ar-dizainu.webp.asset.json";
import photoBoxClose from "@/assets/medals/medalu-kaste-tuvplans.webp.asset.json";
import photoClose from "@/assets/medals/medala-15-tuvplans.webp.asset.json";

const PRODUCT = "/veikals/sokolades-medala";

const MedalShowcaseSection = () => {
  const lang = useCurrentLang();
  const lv = lang === "lv";
  const photos = [
    { src: photoSet.url, alt: lv ? "Šokolādes medaļas 5, 10 un 15 gadi" : "Chocolate medals 5, 10 and 15 years" },
    { src: photoDress.url, alt: lv ? "Šokolādes medaļa 15 ar zilu lentīti" : "Chocolate medal 15 with blue ribbon" },
    { src: photoClose.url, alt: lv ? "Šokolādes medaļa tuvplānā" : "Chocolate medal close-up" },
    { src: photoRibbon.url, alt: lv ? "Šokolādes medaļas ar zilām lentītēm" : "Chocolate medals with blue ribbons" },
    { src: photoPacked.url, alt: lv ? "Šokolādes medaļas iepakotas kastē" : "Chocolate medals packed in a box" },
    { src: photoBox.url, alt: lv ? "Medaļu kaste ar apdrukātu dizainu" : "Medal box with printed design" },
    { src: photoBoxClose.url, alt: lv ? "Medaļu kastes vāks tuvplānā" : "Medal box lid close-up" },
  ];
  return (
    <section id="sokolades-medalas" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 text-primary font-medium mb-3">
            <Medal className="w-4 h-4" />
            {lv ? "Jubilejām un apbalvošanai" : "For anniversaries and awards"}
          </span>
          <h2 className="text-3xl sm:text-4xl text-foreground mb-4">{lv ? "Šokolādes medaļas" : "Chocolate medals"}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {lv
              ? "Karināmas Beļģu šokolādes medaļas ar jūsu skaitli vai logo, zilu lentīti un banti — no 1 gabala."
              : "Hanging Belgian chocolate medals with your number or logo, blue ribbon and bow — from 1 piece."}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto items-start">
          <div className="max-w-md w-full mx-auto rounded-xl overflow-hidden bg-card" style={{ boxShadow: "var(--shadow-card)" }}>
            <video
              className="w-full aspect-[9/16] object-contain bg-muted"
              src={lv ? videoLv.url : videoEn.url}
              poster={lv ? posterLv.url : posterEn.url}
              controls
              loop
              playsInline
              preload="none"
              aria-label={lv ? "Šokolādes medaļa — video" : "Chocolate medal — video"}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {photos.map((p, i) => (
              <HomepageProductLink key={p.src} image={p.src} className={`block rounded-xl overflow-hidden bg-card group ${i === 0 ? "col-span-2" : ""}`} style={{ boxShadow: "var(--shadow-card)" }}>
                <img src={p.src} alt={p.alt} loading="lazy" className="w-full aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-105" />
              </HomepageProductLink>
            ))}
            <Link to={lv ? PRODUCT : `${PRODUCT}?lang=${encodeURIComponent(lang)}`} className="col-span-2 text-center text-sm font-medium text-primary underline underline-offset-4">
              {lv ? "Skatīt produktu veikalā →" : "View product in shop →"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MedalShowcaseSection;
