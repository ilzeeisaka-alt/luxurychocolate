import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { autoT } from "@/i18n/autoTranslate";

const copy = {
  title: "Sīkdatņu iestatījumi",
  text: "Mēs izmantojam sīkdatnes, lai uzlabotu Jūsu pieredzi un analizētu vietnes apmeklējumu. Nospiežot \"Pieņemt\", Jūs piekrītat sīkdatņu izmantošanai.",
  decline: "Noraidīt",
  accept: "Pieņemt",
};

const GA_ID = "G-72FX1S590Z";

function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

// Google Consent Mode v2: deny everything until the visitor chooses.
function setConsentDefaults() {
  gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

function grantConsent() {
  gtag("consent", "update", {
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
}

function loadGA() {
  if (document.getElementById("ga-script")) return;
  const s = document.createElement("script");
  s.id = "ga-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  gtag("js", new Date());
  gtag("config", GA_ID);
}

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);
  const t = autoT(copy, useCurrentLang());

  useEffect(() => {
    setConsentDefaults();
    const consent = localStorage.getItem("cookie-consent");
    if (consent === "accepted") {
      grantConsent();
      loadGA();
    } else if (!consent) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie-consent", "accepted");
    grantConsent();
    loadGA();
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem("cookie-consent", "declined");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-4 sm:p-6 print:hidden"
        >
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 backdrop-blur-md p-5 sm:p-6 shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1 text-sm text-muted-foreground leading-relaxed">
                <p className="font-medium text-foreground mb-1">🍪 {t.title}</p>
                <p>{t.text}</p>
              </div>
              <div className="flex gap-3 shrink-0">
                <button
                  onClick={decline}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
                >
                  {t.decline}
                </button>
                <button
                  onClick={accept}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {t.accept}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
