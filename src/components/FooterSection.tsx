import { Link } from "react-router-dom";
import { Youtube, Linkedin } from "lucide-react";
import NewsletterSignup from "./NewsletterSignup";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { autoT } from "@/i18n/autoTranslate";

const footerLinks = [
  { to: "/katalogs", label: "Pilns produktu katalogs" },
  { to: "/sokolades-ar-logo", label: "Šokolādes ar logo" },
  { to: "/sokolades-klientu-davanam", label: "Korporatīvās dāvanas" },
  { to: "/reklamas-sokolade", label: "Reklāmas šokolādes" },
  { to: "/ziemassvetku-korporativas-sokolades", label: "Ziemassvētku šokolādes" },
  { to: "/sokolades-konferencem", label: "Šokolādes konferencēm" },
  { to: "/sokolades-darbinieku-davanam", label: "Darbinieku dāvanas" },
  { to: "/sokolades-partneru-davanam", label: "Partneru dāvanas" },
  { to: "/korporativo-davanu-idejas", label: "Dāvanu idejas" },
];

const copy = {
  popular: "Populārākās lapas",
  list: "Produktu un rakstu saraksts",
  links: footerLinks,
  contacts: "Kontakti",
  allContacts: "Visi kontakti un rekvizīti →",
  social: "Sociālie tīkli",
  company: "Uzņēmums",
  vat: "PVN Reģ.nr.",
  rights: "Visas tiesības aizsargātas.",
};

const FooterSection = () => {
  const lang = useCurrentLang();
  const t = autoT(copy, lang);
  return (
    <footer className="border-t border-border py-10">
      <div className="container mx-auto flex flex-col gap-6">
        <div className="grid sm:grid-cols-3 gap-6">
          {/* Links */}
          <nav aria-label={t.popular}>
            <p className="text-sm font-medium text-foreground mb-3">{t.popular}</p>
            <ul className="space-y-1.5">
              <li><a href="/katalogs.html" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t.list}</a></li>
              {t.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <p className="text-sm font-medium text-foreground mb-3">{t.contacts}</p>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>
                <a href="tel:+37126177853" className="hover:text-primary transition-colors duration-200">
                  +371 26 177 853
                </a>
              </li>
              <li>
                <a href="mailto:info@luxurychocolate.lv" className="hover:text-primary transition-colors duration-200">
                  info@luxurychocolate.lv
                </a>
              </li>
              <li>Kandavas iela 29a, Rīga, LV-1083</li>
              <li>
                <Link to="/kontakti" className="hover:text-primary transition-colors duration-200 font-medium">
                  {t.allContacts}
                </Link>
              </li>
            </ul>
            <div className="mt-4">
              <p className="text-sm font-medium text-foreground mb-2">{t.social}</p>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <a
                    href="https://www.youtube.com/@LuxuryChocolateLV"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-primary transition-colors duration-200"
                    aria-label="YouTube — Luxury Chocolate"
                  >
                    <Youtube size={16} className="text-primary" />
                    youtube.com/@LuxuryChocolateLV
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/ilze-eisaka/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-primary transition-colors duration-200"
                    aria-label="LinkedIn — Ilze Eisaka"
                  >
                    <Linkedin size={16} className="text-primary" />
                    linkedin.com/in/ilze-eisaka
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Company */}
          <div>
            <p className="text-sm font-medium text-foreground mb-3">{t.company}</p>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>Luxury Chocolate SIA</li>
              <li>{t.vat} LV40103921954</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <NewsletterSignup lang={lang} />
        </div>

        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Luxury Chocolate SIA. {t.rights}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
