import { useEffect, useState, type ReactNode } from "react";
import { useCurrentLang } from "@/i18n/useCurrentLang";
import { isAutoDictionaryReady, loadAutoDictionary } from "@/i18n/autoTranslate";

/** Holds the page until the viewed language's generated translations are loaded, so text never flashes in English. */
const AutoTranslationGate = ({ children, fallback }: { children: ReactNode; fallback: ReactNode }) => {
  const lang = useCurrentLang();
  const [, setLoaded] = useState(0);
  const ready = isAutoDictionaryReady(lang);

  useEffect(() => {
    if (ready) return;
    let active = true;
    loadAutoDictionary(lang).then(() => { if (active) setLoaded((n) => n + 1); });
    return () => { active = false; };
  }, [lang, ready]);

  return <>{ready ? children : fallback}</>;
};

export default AutoTranslationGate;
