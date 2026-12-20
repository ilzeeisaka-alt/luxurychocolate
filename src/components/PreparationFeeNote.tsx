const copy: Record<string, { title: string; body: string }> = {
  lv: { title: "Var pasūtīt arī 1 gabalu — sagatavošana papildus", body: "Varat pasūtīt arī tikai 1 gabalu. Pirmajam šokolādes apdrukas pasūtījumam papildus izstrādājumu cenai pievieno vienreizēju sagatavošanas maksu 302,50 € par pasūtījumu — arī tad, ja pasūtāt tikai 1 gabalu. Tā ietver šokolādes mašīnas ieslēgšanu, šokolādes kausēšanu, temperēšanu, iepildīšanu formās un izņemšanu no formām. Maksa nav par katru gabalu un nav maksa par jaunas formas izveidi." },
  en: { title: "Order even 1 piece — preparation is extra", body: "You can order just 1 piece. For the first chocolate-printing order, a one-time preparation fee of €302.50 per order is added to the product cost, even when ordering only 1 piece. It covers starting the chocolate machine, melting and tempering the chocolate, filling the moulds and removing the chocolates from the moulds. It is not a per-piece charge or a fee for creating a new mould." },
  ru: { title: "Можно заказать даже 1 штуку — подготовка отдельно", body: "Можно заказать всего 1 штуку. При первом заказе шоколада с печатью к стоимости изделий добавляется разовая плата за подготовку — 302,50 € за заказ, даже если заказываете только 1 штуку. Она включает включение шоколадной машины, плавление и темперирование шоколада, заполнение форм и извлечение шоколада из форм. Это не плата за каждую штуку и не плата за создание новой формы." },
  et: { title: "Tellida saab ka 1 tüki — ettevalmistus lisandub", body: "Tellida saab ka ainult 1 tüki. Esimese šokolaaditrüki tellimuse puhul lisandub toodete hinnale ühekordne ettevalmistustasu 302,50 € tellimuse kohta, ka ainult 1 tüki tellimisel. See hõlmab šokolaadimasina käivitamist, šokolaadi sulatamist ja tempereerimist, vormide täitmist ning šokolaadi vormidest eemaldamist. Tasu ei ole tükipõhine ega uue vormi valmistamise tasu." },
};
export default function PreparationFeeNote({ lang }: { lang: string }) {
  const text = copy[lang] ?? copy.en;
  return <section aria-label={text.title} className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
    <h2 className="mb-2 text-sm font-medium text-foreground">{text.title}</h2>
    <p className="text-sm leading-relaxed text-muted-foreground">{text.body}</p>
  </section>;
}