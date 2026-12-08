import { Link } from "react-router-dom";
import HomepageProductLink from "@/components/HomepageProductLink";
import { Sparkles } from "lucide-react";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import videoLv from "@/assets/fortune/laimes-cepumi-video-lv-v5.mp4.asset.json";
import videoEn from "@/assets/fortune/laimes-cepumi-video-en-v5.mp4.asset.json";
import posterLv from "@/assets/fortune/laimes-cepumi-vaks-lv.jpg.asset.json";
import posterEn from "@/assets/fortune/laimes-cepumi-vaks-en.jpg.asset.json";
import photoLogo from "@/assets/fortune/laimes-cepums-ar-logo.webp.asset.json";
import photoBags from "@/assets/fortune/laimes-cepumi-maisinos-lentites.webp.asset.json";
import photoClose from "@/assets/fortune/laimes-cepums-maisina-tuvplans.webp.asset.json";
import photoRibbon from "@/assets/fortune/laimes-cepums-ar-lentiti.webp.asset.json";
import photoBox from "@/assets/fortune/laimes-cepumi-davanu-kaste.webp.asset.json";

const PRODUCT = "/veikals/laimes-cepumi-maisinos-ar-apdrukatam-lentitem-un-logo-uzlimem-uz-maisina-laimes-c";

const FortuneCookieShowcaseSection = () => {
  const lang = useCurrentLang();
  const lv = lang === "lv";
  const photos = [
    { src: photoLogo.url, alt: lv ? "Laimes cepums ar logo maisiņā ar apdrukātu lentīti" : "Fortune cookie with logo in a bag with printed ribbon" },
    { src: photoBags.url, alt: lv ? "Laimes cepumi maisiņos ar apdrukātām lentītēm" : "Fortune cookies in bags with printed ribbons" },
    { src: photoBox.url, alt: lv ? "Laimes cepumi dāvanu kastē ar uzlīmi" : "Fortune cookies in a gift box with label" },
    { src: photoRibbon.url, alt: lv ? "Laimes cepums ar logo un apdrukātu lentīti" : "Fortune cookie with logo and printed ribbon" },
    { src: photoClose.url, alt: lv ? "Laimes cepums maisiņā tuvplānā" : "Fortune cookie in a bag close-up" },
  ];
  return (
    <section id="laimes-cepumi-video" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 text-primary font-medium mb-3">
            <Sparkles className="w-4 h-4" />
            {lv ? "Ar jūsu logo un tekstu" : "With your logo and message"}
          </span>
          <h2 className="text-3xl sm:text-4xl text-foreground mb-4">{lv ? "Laimes cepumi ar logo" : "Fortune cookies with logo"}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {lv
              ? "Laimes cepumi maisiņos ar apdrukātām lentītēm un logo uzlīmēm — jūsu teksts katrā cepumā."
              : "Fortune cookies in bags with printed ribbons and logo labels — your message in every cookie."}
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
              aria-label={lv ? "Laimes cepumi — video" : "Fortune cookies — video"}
            />
          </div>
          <div className="grid grid-cols-1 gap-4">
            {photos.map((p) => (
              <HomepageProductLink key={p.src} image={p.src} className="block rounded-xl overflow-hidden bg-card group" style={{ boxShadow: "var(--shadow-card)" }}>
                <img src={p.src} alt={p.alt} loading="lazy" className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105" />
              </HomepageProductLink>
            ))}
            <Link to={lv ? PRODUCT : `${PRODUCT}?lang=${encodeURIComponent(lang)}`} className="text-center text-sm font-medium text-primary underline underline-offset-4">
              {lv ? "Skatīt produktu veikalā →" : "View product in shop →"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FortuneCookieShowcaseSection;
