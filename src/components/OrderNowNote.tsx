import { Clock } from "lucide-react";

const copy: Record<string, { title: string; body: string }> = {
  lv: { title: "Pasakiet, kad pasūtījums nepieciešams", body: "Norādiet datumu, uz kuru pasūtījumam jābūt gatavam — mēs darīsim visu, lai paspētu uz Jūsu laiku. Neko nevajag atlikt: vizualizāciju ar savu logo varat izveidot uzreiz šajā lapā, un AI asistents čatā uzreiz saskaita cenu ar visām zināmajām papildu izmaksām." },
  en: { title: "Tell us when you need your order", body: "Give us the date your order must be ready — we will do everything we can to make it in time. Nothing has to wait: create a visualization with your logo right on this page, and the AI assistant in the chat adds up the price with all known extra costs straight away." },
  ru: { title: "Скажите, к какому сроку нужен заказ", body: "Укажите дату, к которой заказ должен быть готов, — мы сделаем всё, чтобы успеть к вашему сроку. Ничего не нужно откладывать: визуализацию со своим логотипом можно создать сразу на этой странице, а AI-ассистент в чате сразу посчитает цену со всеми известными дополнительными расходами." },
  et: { title: "Öelge, millal tellimust vajate", body: "Andke teada kuupäev, milleks tellimus peab valmis olema — teeme kõik, et teie tähtajaks jõuda. Midagi ei pea edasi lükkama: visualiseeringu oma logoga saate luua kohe sellel lehel ning AI-assistent vestluses arvutab kohe hinna koos kõigi teadaolevate lisakuludega." },
};

export default function OrderNowNote({ lang }: { lang: string }) {
  const text = copy[lang] ?? copy.en;
  return (
    <section aria-label={text.title} className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
        <Clock className="h-4 w-4 shrink-0 text-primary" />
        {text.title}
      </h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{text.body}</p>
    </section>
  );
}
