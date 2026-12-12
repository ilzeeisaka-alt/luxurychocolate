import type { Lang } from "./types";
import { expandLangs } from "./expandLangs";
import * as nl from "./nl";
import * as pl from "./pl";
import * as cs from "./cs";

const NEW_LANGS = ["de","fr","it","es","ar","nl","pl","cs","pt","el","tr","hu","ro","bg","hr","sk","sl","uk","sr","bs","mk","sq","is","zh","ja","ko","hi","bn","ur","fa","he","th","vi","id","ms","tl","sw","am","ka","az","kk","hy","be"] as const;

type BaseLang = "lv" | "en" | "ru" | "et" | "lt";
const withNordics = <T>(base: Record<BaseLang, T>): Record<Lang, T> => {
  const result: any = { ...base, sv: base.en, no: base.en, fi: base.en, da: base.en };
  for (const l of NEW_LANGS) result[l] = base.en;
  return expandLangs(result);
};

type OldLang = "lv" | "en" | "ru" | "et" | "lt" | "sv" | "no" | "fi" | "da";
const addNewLangs = <T>(base: Record<OldLang, T>): Record<Lang, T> => {
  const result: any = { ...base };
  for (const l of NEW_LANGS) result[l] = base.en;
  return expandLangs(result);
};


export const quickFacts: Record<Lang, { heading: string; facts: string[] }> = addNewLangs({
  lv: {
    heading: "Kāpēc izvēlēties mūs",
    facts: ["Šokolāde ar logo pasūtījums no 1 gabala", "Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.", "Premium Beļģu šokolāde (Barry Callebaut)", "Bezmaksas dizaina skices korporatīvajām dāvanām"],
  },
  en: {
    heading: "Why choose us",
    facts: ["Minimum order: from 50 pcs", "Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us.", "Premium Belgian chocolate", "Custom design with your logo"],
  },
  ru: {
    heading: "Почему выбирают нас",
    facts: ["Минимальный заказ: от 50 шт.", "Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами.", "Премиум бельгийский шоколад", "Индивидуальный дизайн с вашим логотипом"],
  },
  et: {
    heading: "Miks valida meid",
    facts: ["Minimaalne tellimus: alates 50 tk", "Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega.", "Premium Belgia šokolaad", "Individuaalne disain teie logoga"],
  },
  lt: {
    heading: "Kodėl rinktis mus",
    facts: ["Minimalus užsakymas: nuo 50 vnt.", "Gamyba ir pristatymas pagal susitarimą. Labai skubiems užsakymams galima pagaminti ir pristatyti per vieną dieną — galimybę suderinkite su mumis.", "Premium belgiškas šokoladas", "Individualus dizainas su jūsų logotipu"],
  },
  sv: {
    heading: "Varför välja oss",
    facts: ["Minsta beställning: från 50 st", "Produktion och leverans enligt överenskommelse. Vid mycket brådskande beställningar kan produktion och leverans även vara möjlig inom en dag — bekräfta möjligheten med oss.", "Premium belgisk choklad", "Anpassad design med din logotyp"],
  },
  no: {
    heading: "Hvorfor velge oss",
    facts: ["Minste bestilling: fra 50 stk", "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss.", "Premium belgisk sjokolade", "Individuell design med din logo"],
  },
  fi: {
    heading: "Miksi valita meidät",
    facts: ["Minimitilaus: alkaen 50 kpl", "Tuotanto ja toimitus sopimuksen mukaan. Erittäin kiireelliset tilaukset voidaan mahdollisesti valmistaa ja toimittaa yhdessä päivässä — varmista mahdollisuus meiltä.", "Premium belgialainen suklaa", "Yksilöllinen suunnittelu logollasi"],
  },
  da: {
    heading: "Hvorfor velge oss",
    facts: ["Minste bestilling: fra 50 stk", "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss.", "Premium belgisk sjokolade", "Individuell design med din logo"],
  },
});

export const clientExamples: Record<Lang, { subtitle: string; heading: string; srOnly: string }> = addNewLangs({
  lv: { subtitle: "Klientu piemēri", heading: "Pasaules zīmoli uzticas mums", srOnly: "Klientu piemēri — pasaules zīmoli, kas uzticas Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  en: { subtitle: "Client examples", heading: "World brands trust us", srOnly: "Client examples — world brands that trust Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  ru: { subtitle: "Примеры клиентов", heading: "Мировые бренды доверяют нам", srOnly: "Примеры клиентов — мировые бренды, которые доверяют Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  et: { subtitle: "Klientide näited", heading: "Maailma brändid usaldavad meid", srOnly: "Klientide näited — maailma brändid, kes usaldavad Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  lt: { subtitle: "Klientų pavyzdžiai", heading: "Pasaulio prekės ženklai mumis pasitiki", srOnly: "Klientų pavyzdžiai — pasaulio prekės ženklai, kurie pasitiki Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  sv: { subtitle: "Kundexempel", heading: "Världens varumärken litar på oss", srOnly: "Kundexempel — världens varumärken som litar på Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  no: { subtitle: "Kundeeksempler", heading: "Verdens merkevarer stoler på oss", srOnly: "Kundeeksempler — verdens merkevarer som stoler på Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  fi: { subtitle: "Asiakasesimerkkejä", heading: "Maailman brändit luottavat meihin", srOnly: "Asiakasesimerkkejä — maailman brändit, jotka luottavat Luxury Chocolateen: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
  da: { subtitle: "Kundeeksempler", heading: "Verdens brands stoler på os", srOnly: "Kundeeksempler — verdens brands, der stoler på Luxury Chocolate: MasterCard, Bosch, Chopard, Samsung, Vodafone, Volkswagen." },
});

export const howToOrder: Record<Lang, { heading: string; steps: string[]; footer: string; srOnly: string }> = addNewLangs({
  lv: {
    heading: "Kā pasūtīt personalizētās šokolādes",
    steps: ["Atsūtiet savu logo vai ideju", "Mēs izveidosim dizaina paraugu", "Apstipriniet dizainu", "Mēs izgatavosim un piegādāsim"],
    footer: "Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.",
    srOnly: "Kā pasūtīt personalizētās šokolādes: 1) Atsūtiet savu logo vai ideju, 2) Mēs izveidosim dizaina paraugu, 3) Apstipriniet dizainu, 4) Mēs izgatavosim un piegādāsim.",
  },
  en: {
    heading: "How to order personalized chocolate",
    steps: ["Send your logo or idea", "We'll create a design preview", "Approve the design", "We produce and deliver"],
    footer: "Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us.",
    srOnly: "How to order personalized chocolate: 1) Send your logo, 2) We create a design preview, 3) Approve the design, 4) We produce and deliver.",
  },
  ru: {
    heading: "Как заказать персонализированный шоколад",
    steps: ["Отправьте свой логотип или идею", "Мы создадим макет дизайна", "Утвердите дизайн", "Мы изготовим и доставим"],
    footer: "Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами.",
    srOnly: "Как заказать: 1) Отправьте логотип, 2) Мы создадим макет, 3) Утвердите дизайн, 4) Мы изготовим и доставим.",
  },
  et: {
    heading: "Kuidas tellida personaliseeritud šokolaadi",
    steps: ["Saatke oma logo või idee", "Loome disaini eelvaate", "Kinnitage disain", "Toodame ja tarnime"],
    footer: "Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega.",
    srOnly: "Kuidas tellida: 1) Saatke logo, 2) Loome disaini eelvaate, 3) Kinnitage disain, 4) Toodame ja tarnime.",
  },
  lt: {
    heading: "Kaip užsakyti personalizuotą šokoladą",
    steps: ["Atsiųskite savo logotipą ar idėją", "Sukursime dizaino peržiūrą", "Patvirtinkite dizainą", "Pagaminsime ir pristatysime"],
    footer: "Gamyba ir pristatymas pagal susitarimą. Labai skubiems užsakymams galima pagaminti ir pristatyti per vieną dieną — galimybę suderinkite su mumis.",
    srOnly: "Kaip užsakyti: 1) Atsiųskite logotipą, 2) Sukursime dizaino peržiūrą, 3) Patvirtinkite dizainą, 4) Pagaminsime ir pristatysime.",
  },
  sv: {
    heading: "Hur man beställer personlig choklad",
    steps: ["Skicka din logotyp eller idé", "Vi skapar en designförhandsvisning", "Godkänn designen", "Vi producerar och levererar"],
    footer: "Produktion och leverans enligt överenskommelse. Vid mycket brådskande beställningar kan produktion och leverans även vara möjlig inom en dag — bekräfta möjligheten med oss.",
    srOnly: "Hur man beställer: 1) Skicka logotyp, 2) Vi skapar designförhandsvisning, 3) Godkänn, 4) Vi producerar och levererar.",
  },
  no: {
    heading: "Hvordan bestille personlig sjokolade",
    steps: ["Send din logo eller idé", "Vi lager en designforhåndsvisning", "Godkjenn designet", "Vi produserer og leverer"],
    footer: "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss.",
    srOnly: "Hvordan bestille: 1) Send logo, 2) Vi lager designforhåndsvisning, 3) Godkjenn, 4) Vi produserer og leverer.",
  },
  fi: {
    heading: "Miten tilata personoitua suklaata",
    steps: ["Lähetä logosi tai ideasi", "Luomme suunnitelman esikatselun", "Hyväksy suunnitelma", "Valmistamme ja toimitamme"],
    footer: "Tuotanto ja toimitus sopimuksen mukaan. Erittäin kiireelliset tilaukset voidaan mahdollisesti valmistaa ja toimittaa yhdessä päivässä — varmista mahdollisuus meiltä.",
    srOnly: "Miten tilata: 1) Lähetä logo, 2) Luomme esikatselun, 3) Hyväksy, 4) Valmistamme ja toimitamme.",
  },
  da: {
    heading: "Hvordan bestille personlig sjokolade",
    steps: ["Send din logo eller idé", "Vi lager en designforhåndsvisning", "Godkjenn designet", "Vi produserer og leverer"],
    footer: "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss.",
    srOnly: "Hvordan bestille: 1) Send logo, 2) Vi lager designforhåndsvisning, 3) Godkjenn, 4) Vi produserer og leverer.",
  },
});

export const trust: Record<Lang, { heading: string; stats: { value: string; label: string }[]; clientsLabel: string; testimonials: { quote: string; author: string; company: string }[]; guarantees: string[] }> = addNewLangs({
  lv: {
    heading: "Kāpēc mums uzticas",
    stats: [{ value: "500+", label: "Izpildīti pasūtījumi" }, { value: "10+", label: "Gadu pieredze" }, { value: "98%", label: "Klientu apmierinātība" }, { value: "30+", label: "Valstis" }],
    clientsLabel: "Mums uzticas vadošie uzņēmumi",
    testimonials: [
      { quote: "Izcila kvalitāte un ātra piegāde. Mūsu klienti bija sajūsmā par personalizētajām šokolādēm!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate palīdzēja mums radīt neaizmirstamu korporatīvo dāvanu. Ļoti profesionāla pieeja.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Jau trešo gadu pasūtām šokolādes ar mūsu logo — vienmēr augstākajā līmenī.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kvalitātes garantija", "Sertificēta ražotne", "Piegāde visā pasaulē", "Izgatavošana un piegāde pēc vienošanās"],
  },
  en: {
    heading: "Why clients trust us",
    stats: [{ value: "500+", label: "Orders completed" }, { value: "10+", label: "Years of experience" }, { value: "98%", label: "Client satisfaction" }, { value: "30+", label: "Countries" }],
    clientsLabel: "Trusted by leading companies",
    testimonials: [
      { quote: "Excellent quality and fast delivery. Our clients were delighted with the personalized chocolates!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate helped us create an unforgettable corporate gift. Very professional approach.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Third year ordering chocolates with our logo — always top quality.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Quality guarantee", "Certified facility", "Worldwide delivery", "Production and delivery by agreement"],
  },
  ru: {
    heading: "Почему нам доверяют",
    stats: [{ value: "500+", label: "Выполненных заказов" }, { value: "10+", label: "Лет опыта" }, { value: "98%", label: "Удовлетворённость клиентов" }, { value: "30+", label: "Стран" }],
    clientsLabel: "Нам доверяют ведущие компании",
    testimonials: [
      { quote: "Отличное качество и быстрая доставка. Наши клиенты были в восторге от персонализированного шоколада!", author: "Анна К.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate помог нам создать незабываемый корпоративный подарок. Очень профессиональный подход.", author: "Мартиньш Б.", company: "Tech Solutions" },
      { quote: "Третий год заказываем шоколад с нашим логотипом — всегда на высшем уровне.", author: "Иева Л.", company: "Baltic Events" },
    ],
    guarantees: ["Гарантия качества", "Сертифицированное производство", "Доставка по всему миру", "Изготовление и доставка по согласованию"],
  },
  et: {
    heading: "Miks kliendid usaldavad meid",
    stats: [{ value: "500+", label: "Täidetud tellimust" }, { value: "10+", label: "Aastat kogemust" }, { value: "98%", label: "Kliendi rahulolu" }, { value: "30+", label: "Riiki" }],
    clientsLabel: "Meid usaldavad juhtivad ettevõtted",
    testimonials: [
      { quote: "Suurepärane kvaliteet ja kiire tarne. Meie kliendid olid personaliseeritud šokolaadist vaimustuses!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate aitas meil luua unustamatu korporatiivkingituse. Väga professionaalne lähenemine.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Kolmandat aastat tellime šokolaadi meie logoga — alati tipptasemel.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kvaliteedigarantii", "Sertifitseeritud tootmine", "Tarne üle maailma", "Valmistamine ja tarne kokkuleppel"],
  },
  lt: {
    heading: "Kodėl klientai mumis pasitiki",
    stats: [{ value: "500+", label: "Įvykdytų užsakymų" }, { value: "10+", label: "Metų patirties" }, { value: "98%", label: "Klientų pasitenkinimas" }, { value: "30+", label: "Šalių" }],
    clientsLabel: "Mumis pasitiki pirmaujančios įmonės",
    testimonials: [
      { quote: "Puiki kokybė ir greitas pristatymas. Mūsų klientai buvo sužavėti personalizuotu šokoladu!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate padėjo mums sukurti neužmirštamą korporatyvinę dovaną. Labai profesionalus požiūris.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Trečius metus užsakome šokoladą su mūsų logotipu — visada aukščiausio lygio.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kokybės garantija", "Sertifikuota gamykla", "Pristatymas visame pasaulyje", "Gamyba ir pristatymas pagal susitarimą"],
  },
  sv: {
    heading: "Varför kunderna litar på oss",
    stats: [{ value: "500+", label: "Genomförda beställningar" }, { value: "10+", label: "Års erfarenhet" }, { value: "98%", label: "Kundnöjdhet" }, { value: "30+", label: "Länder" }],
    clientsLabel: "Ledande företag litar på oss",
    testimonials: [
      { quote: "Utmärkt kvalitet och snabb leverans!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate hjälpte oss skapa en oförglömlig företagspresent.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Tredje året vi beställer — alltid toppkvalitet.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kvalitetsgaranti", "Certifierad produktion", "Leverans världen över", "Produktion och leverans enligt överenskommelse"],
  },
  no: {
    heading: "Hvorfor kundene stoler på oss",
    stats: [{ value: "500+", label: "Gjennomførte bestillinger" }, { value: "10+", label: "Års erfaring" }, { value: "98%", label: "Kundetilfredshet" }, { value: "30+", label: "Land" }],
    clientsLabel: "Ledende bedrifter stoler på oss",
    testimonials: [
      { quote: "Utmerket kvalitet og rask levering!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate hjalp oss med en uforglemmelig bedriftsgave.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Tredje året vi bestiller — alltid topp kvalitet.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kvalitetsgaranti", "Sertifisert produksjon", "Levering over hele verden", "Produksjon og levering etter avtale"],
  },
  fi: {
    heading: "Miksi asiakkaat luottavat meihin",
    stats: [{ value: "500+", label: "Toteutettua tilausta" }, { value: "10+", label: "Vuoden kokemus" }, { value: "98%", label: "Asiakastyytyväisyys" }, { value: "30+", label: "Maata" }],
    clientsLabel: "Johtavat yritykset luottavat meihin",
    testimonials: [
      { quote: "Erinomainen laatu ja nopea toimitus!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate auttoi luomaan unohtumattoman yrityslahjan.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Kolmatta vuotta tilaamme — aina huippulaatua.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Laatutakuu", "Sertifioitu tuotanto", "Toimitus maailmanlaajuisesti", "Tuotanto ja toimitus sopimuksen mukaan"],
  },
  da: {
    heading: "Hvorfor kundene stoler på oss",
    stats: [{ value: "500+", label: "Gjennomførte bestillinger" }, { value: "10+", label: "Års erfaring" }, { value: "98%", label: "Kundetilfredshet" }, { value: "30+", label: "Land" }],
    clientsLabel: "Ledende bedrifter stoler på oss",
    testimonials: [
      { quote: "Utmerket kvalitet og rask levering!", author: "Anna K.", company: "SIA MarketPro" },
      { quote: "Luxury Chocolate hjalp oss med en uforglemmelig bedriftsgave.", author: "Mārtiņš B.", company: "Tech Solutions" },
      { quote: "Tredje året vi bestiller — alltid topp kvalitet.", author: "Ieva L.", company: "Baltic Events" },
    ],
    guarantees: ["Kvalitetsgaranti", "Sertifisert produksjon", "Levering over hele verden", "Produksjon og levering etter avtale"],
  },
});

export const products: Record<Lang, { heading: string; subtitle: string; items: { title: string; description: string; alt: string }[] }> = addNewLangs({
  lv: {
    heading: "Mūsu piedāvājums: No personalizētām šokolādes tāfelītēm līdz dāvanu komplektiem",
    subtitle: "Katrs produkts tiek pielāgots Jūsu zīmolam — no dizaina līdz garšai. Pasūtījumi no 1 gabala. Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.",
    items: [
      { title: "Šokolādes tāfelītes", description: "Personalizētas šokolādes tāfelītes ar Jūsu uzņēmuma logo — ideālas viesnīcu viesiem un biznesa tikšanām.", alt: "Personalizēta beļģu šokolāde ar uzņēmuma logo — dāvana klientiem" },
      { title: "Dāvanu komplekti", description: "Beļģu šokolādes dāvanu komplekti ar piegādi visā Latvijā — premium dāvanu grozi ar personalizētu dizainu.", alt: "Ekskluzīva dāvanu kaste 'Chocolate Book' ar magnētisko aizdari" },
      { title: "Šokolādes konfektes", description: "Personalizētas konfekšu kastes uzņēmuma jubilejai, partneru sveikšanai un ekskluzīvām korporatīvajām dāvanām.", alt: "Šokolādes logo druka uz luksusa konfektēm" },
      { title: "Šokolādes grāmata", description: "Šokolādes grāmata ar magnētisko aizdari un logo — ekskluzīva dāvanu kastīte bibliotēkām, konkursiem un pasākumiem.", alt: "Ekskluzīva šokolādes grāmata — dāvanu kastīte grāmatas formā ar magnētisku aizdari" },
    ],
  },
  en: {
    heading: "Our chocolates",
    subtitle: "Each product is customized to your brand — from design to taste.",
    items: [
      { title: "Chocolate bars", description: "With your company logo and custom packaging.", alt: "Personalized chocolate bar with company logo and custom packaging" },
      { title: "Gift sets", description: "Elegant box with 5 handcrafted pralines.", alt: "Elegant corporate chocolate gift box with pralines" },
      { title: "Chocolate pralines", description: "Pralines with cream filling and personalized design.", alt: "Premium chocolate pralines with cream filling and personalized design" },
      { title: "Chocolate Book Box", description: "Book-shaped gift box with magnetic closure — perfect for libraries and events.", alt: "Chocolate book box with magnetic closure" },
    ],
  },
  ru: {
    heading: "Наш шоколад",
    subtitle: "Каждый продукт адаптируется под ваш бренд — от дизайна до вкуса.",
    items: [
      { title: "Шоколадные плитки", description: "С логотипом вашей компании и индивидуальной упаковкой.", alt: "Персонализированная шоколадная плитка с логотипом компании" },
      { title: "Подарочные наборы", description: "Элегантная коробка с 5 пралине ручной работы.", alt: "Элегантная корпоративная подарочная коробка с шоколадом" },
      { title: "Шоколадные конфеты", description: "Пралине с кремовой начинкой и персонализированным дизайном.", alt: "Премиум шоколадные пралине с кремовой начинкой" },
      { title: "Шоколадная книга", description: "Подарочная коробка в форме книги с магнитной застёжкой — идеально для библиотек и мероприятий.", alt: "Шоколадная книга — подарочная коробка с магнитной застёжкой" },
    ],
  },
  et: {
    heading: "Meie šokolaadid",
    subtitle: "Iga toode kohandatakse teie brändile — disainist maitseni.",
    items: [
      { title: "Šokolaadid", description: "Teie ettevõtte logo ja individuaalse pakendiga.", alt: "Personaliseeritud šokolaad ettevõtte logo ja individuaalse pakendiga" },
      { title: "Kinkekomplektid", description: "Elegantne karp 5 käsitööna valmistatud pralineega.", alt: "Elegantne korporatiivne šokolaadi kinkekarp pralineedega" },
      { title: "Šokolaadipralineed", description: "Pralineed kreemitäidise ja personaliseeritud disainiga.", alt: "Premium šokolaadipralineed kreemitäidise ja personaliseeritud disainiga" },
      { title: "Šokolaadiraamat", description: "Kinkekarp raamatu kujul magnetilise sulguriga — ideaalne raamatukogudele ja üritustele.", alt: "Šokolaadiraamat — kinkekarp magnetilise sulguriga" },
    ],
  },
  lt: {
    heading: "Mūsų šokoladai",
    subtitle: "Kiekvienas produktas pritaikomas jūsų prekės ženklui — nuo dizaino iki skonio.",
    items: [
      { title: "Šokolado plyteliai", description: "Su jūsų įmonės logotipu ir individualia pakuote.", alt: "Personalizuotas šokolado plytelis su įmonės logotipu" },
      { title: "Dovanų rinkiniai", description: "Elegantiškas dėžutė su 5 rankų darbo pralinė.", alt: "Elegantiškas korporatyvinis šokolado dovanų rinkinys" },
      { title: "Šokolado pralinė", description: "Pralinė su kreminio įdaru ir personalizuotu dizainu.", alt: "Premium šokolado pralinė su kreminio įdaru" },
      { title: "Šokolado knyga", description: "Dovanų dėžutė knygos formos su magnetiniu užsegimu — puikiai tinka bibliotekoms ir renginiams.", alt: "Šokolado knyga — dovanų dėžutė su magnetiniu užsegimu" },
    ],  },
  sv: {
    heading: "Våra choklader",
    subtitle: "Varje produkt anpassas till ditt varumärke — från design till smak.",
    items: [
      { title: "Chokladkakor", description: "Med ditt företagslogotyp och anpassad förpackning.", alt: "Personlig chokladkaka med företagslogotyp" },
      { title: "Presentset", description: "Elegant låda med 5 handgjorda praliner.", alt: "Elegant företags chokladpresentlåda" },
      { title: "Chokladpraliner", description: "Praliner med krämfyllning och personlig design.", alt: "Premium chokladpraliner med krämfyllning" },
      { title: "Chokladbok", description: "Presentlåda i bokform med magnetlås.", alt: "Chokladbok med magnetlås" },
    ],
  },
  no: {
    heading: "Våre sjokolader",
    subtitle: "Hvert produkt tilpasses ditt merke — fra design til smak.",
    items: [
      { title: "Sjokoladeplater", description: "Med din bedrifts logo og tilpasset emballasje.", alt: "Personlig sjokoladeplate med bedriftslogo" },
      { title: "Gavesett", description: "Elegant eske med 5 håndlagde praliner.", alt: "Elegant bedrifts sjokoladegaveeske" },
      { title: "Sjokoladepraliner", description: "Praliner med kremfyll og personlig design.", alt: "Premium sjokoladepraliner med kremfyll" },
      { title: "Sjokoladebok", description: "Gaveeske i bokform med magnetlukking.", alt: "Sjokoladebok med magnetlukking" },
    ],
  },
  fi: {
    heading: "Suklaamme",
    subtitle: "Jokainen tuote räätälöidään brändillesi — suunnittelusta makuun.",
    items: [
      { title: "Suklaalevyt", description: "Yrityksesi logolla ja yksilöllisellä pakkauksella.", alt: "Personoitu suklaalevy yrityksen logolla" },
      { title: "Lahjasetit", description: "Elegantti laatikko 5 käsintehdyllä pralineella.", alt: "Elegantti yrityslahjasuklaarasia" },
      { title: "Suklaapraliinit", description: "Praliinit kermatäytteellä ja personoidulla designilla.", alt: "Premium suklaapraliinit kermatäytteellä" },
      { title: "Suklaakirja", description: "Kirjanmuotoinen lahjalaatikko magneettisuljolla.", alt: "Suklaakirja magneettisuljolla" },
    ],
  },
  da: {
    heading: "Våre sjokolader",
    subtitle: "Hvert produkt tilpasses ditt merke — fra design til smak.",
    items: [
      { title: "Sjokoladeplater", description: "Med din bedrifts logo og tilpasset emballasje.", alt: "Personlig sjokoladeplate med bedriftslogo" },
      { title: "Gavesett", description: "Elegant eske med 5 håndlagde praliner.", alt: "Elegant bedrifts sjokoladegaveeske" },
      { title: "Sjokoladepraliner", description: "Praliner med kremfyll og personlig design.", alt: "Premium sjokoladepraliner med kremfyll" },
      { title: "Sjokoladebok", description: "Gaveeske i bokform med magnetlukking.", alt: "Sjokoladebok med magnetlukking" },
    ],
  },
});

export const faqContent: Record<Lang, { heading: string; items: { q: string; a: string }[] }> = addNewLangs({
  lv: {
    heading: "Biežāk uzdotie jautājumi",
    items: [
      { q: "Kāds ir minimālais pasūtījums personalizētām šokolādēm?", a: "Minimālais pasūtījums ir no 50 gab. Taču šokolāde ar logo pasūtījums iespējams jau no 1 gabala — ideāli prototipēšanai vai ekskluzīvām dāvanām." },
      { q: "Cik ātra ir korporatīvo dāvanu izgatavošana?", a: "Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums." },
      { q: "Kāda kvalitātes šokolāde tiek izmantota?", a: "Mēs izmantojam tikai premium Beļģu šokolādi — piena, tumšo un balto šokolādi no sertificētām ražotnēm (Barry Callebaut)." },
      { q: "Vai ir iespējams pasūtīt šokolādes ar pilnkrāsu apdruku?", a: "Jā, mēs piedāvājam pilnkrāsu apdruku tieši uz šokolādes virsmas — Jūsu logo, dizains vai jebkurš grafisks motīvs. Ideāli piemērots šokolādes vizītkartēm ar uzņēmuma apdruku un individuāla dizaina šokolādes dekoriem desertiem." },
      { q: "Kādiem pasākumiem piemērotas korporatīvās šokolādes?", a: "Reklāmas saldumi izstādēm un konferencēm, ekskluzīvas korporatīvās dāvanas klientiem ar logo, personalizēta šokolāde biznesa partneru sveikšanai, oriģinālas dāvanas sadarbības partneriem svētkos, personalizētas konfekšu kastes uzņēmuma jubilejai un maza šokolāde ar logo pie kafijas." },
      { q: "Vai piedāvājat piegādi ārpus Latvijas?", a: "Jā, mēs piegādājam beļģu šokolādes dāvanu komplektus ar piegādi visā Latvijā un uz vairāk nekā 30 valstīm pasaulē." },
      { q: "Vai piedāvājat bezmaksas dizaina skices?", a: "Jā, mēs piedāvājam bezmaksas dizaina skices korporatīvajām dāvanām 24 stundu laikā. Sazinieties ar mums un saņemiet vizualizāciju bez maksas." },
      { q: "Kādi specifiski produkti ir pieejami?", a: "Piedāvājam šokolādes grāmatu ar magnētisko aizdari un logo, personalizētas šokolādes tāfelītes viesnīcu viesiem, premium dāvanu grozus ar beļģu šokolādi, kā arī individuāla dizaina šokolādes dekorus desertiem." },
    ],
  },
  en: {
    heading: "Frequently asked questions",
    items: [
      { q: "What is the minimum order for personalized chocolates?", a: "The minimum order is 50 pieces. This is a convenient quantity for both smaller events and large corporate campaigns." },
      { q: "How long does it take to produce chocolate with a logo?", a: "Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us." },
      { q: "What quality chocolate is used?", a: "We use only premium Belgian chocolate — milk, dark, and white chocolate from certified facilities." },
      { q: "Can I order chocolates with full-color printing?", a: "Yes, we offer full-color printing directly on the chocolate surface — your logo, design, or any graphic motif. The print is food-safe." },
      { q: "What events are corporate chocolates suitable for?", a: "Personalized chocolates are ideal for conferences, exhibitions, client meetings, Christmas gifts, company anniversaries, product presentations, and VIP hospitality." },
      { q: "Do you deliver outside Latvia?", a: "Yes, we deliver personalized chocolates to over 30 countries worldwide." },
    ],
  },
  ru: {
    heading: "Часто задаваемые вопросы",
    items: [
      { q: "Какой минимальный заказ для персонализированного шоколада?", a: "Минимальный заказ от 50 штук. Это удобный объём как для небольших мероприятий, так и для крупных корпоративных кампаний." },
      { q: "Сколько времени занимает изготовление шоколада с логотипом?", a: "Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами." },
      { q: "Какой шоколад используется?", a: "Мы используем только премиум бельгийский шоколад — молочный, тёмный и белый от сертифицированных производителей." },
      { q: "Можно заказать шоколад с полноцветной печатью?", a: "Да, мы предлагаем полноцветную печать прямо на поверхности шоколада — логотип, дизайн или любой графический мотив. Печать пищевая безопасная." },
      { q: "Для каких мероприятий подходит корпоративный шоколад?", a: "Персонализированный шоколад идеален для конференций, выставок, встреч с клиентами, рождественских подарков, юбилеев компании и VIP-гостеприимства." },
      { q: "Доставляете ли вы за пределы Латвии?", a: "Да, мы доставляем персонализированный шоколад в более чем 30 стран мира." },
    ],
  },
  et: {
    heading: "Korduma kippuvad küsimused",
    items: [
      { q: "Milline on minimaalne tellimus personaliseeritud šokolaadile?", a: "Minimaalne tellimus on 50 tükki. See on mugav kogus nii väiksematele üritustele kui ka suurtele korporatiivkampaaniatele." },
      { q: "Kui kaua võtab šokolaadi logoga tootmine aega?", a: "Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega." },
      { q: "Millist kvaliteeti šokolaadi kasutatakse?", a: "Kasutame ainult premium Belgia šokolaadi — piima, tumedat ja valget šokolaadi sertifitseeritud tootmisüksustest." },
      { q: "Kas saan tellida šokolaadi täisvärvilise trükiga?", a: "Jah, pakume täisvärvilist trükki otse šokolaadi pinnale — teie logo, disain või mis tahes graafiline motiiv. Trükk on toiduohutu." },
      { q: "Millistele üritustele sobivad korporatiivšokolaadid?", a: "Personaliseeritud šokolaadid sobivad konverentsidele, messidele, klientide kohtumistele, jõulukingitusteks, ettevõtte juubelitele ja VIP-külalislahkusele." },
      { q: "Kas tarnite väljaspool Lätit?", a: "Jah, tarnime personaliseeritud šokolaade üle 30 riiki üle maailma." },
    ],
  },
  lt: {
    heading: "Dažniausiai užduodami klausimai",
    items: [
      { q: "Koks minimalus užsakymas personalizuotam šokoladui?", a: "Minimalus užsakymas — 50 vnt. Tai patogus kiekis tiek mažesniems renginiams, tiek didelėms korporatyvinėms kampanijoms." },
      { q: "Kiek laiko užtrunka šokolado su logotipu gamyba?", a: "Gamyba ir pristatymas pagal susitarimą. Labai skubiems užsakymams galima pagaminti ir pristatyti per vieną dieną — galimybę suderinkite su mumis." },
      { q: "Kokios kokybės šokoladas naudojamas?", a: "Naudojame tik premium belgišką šokoladą — pieninį, tamsų ir baltą iš sertifikuotų gamyklų." },
      { q: "Ar galiu užsakyti šokoladą su pilnos spalvos spauda?", a: "Taip, siūlome pilnos spalvos spaudą tiesiog ant šokolado paviršiaus — jūsų logotipas, dizainas ar bet koks grafinis motyvas. Spauda yra maistui saugi." },
      { q: "Kokiems renginiams tinka korporatyvinis šokoladas?", a: "Personalizuotas šokoladas idealus konferencijoms, parodoms, susitikimams su klientais, kalėdinėms dovanoms, įmonės jubiliejams ir VIP svetingumui." },
      { q: "Ar pristatote už Latvijos ribų?", a: "Taip, pristatome personalizuotą šokoladą į daugiau nei 30 šalių visame pasaulyje." },
    ],  },
  sv: {
    heading: "Vanliga frågor",
    items: [
      { q: "Vad är minsta beställning?", a: "Minsta beställningen är 50 stycken." },
      { q: "Hur lång tid tar produktionen?", a: "Produktion och leverans enligt överenskommelse. Vid mycket brådskande beställningar kan produktion och leverans även vara möjlig inom en dag — bekräfta möjligheten med oss." },
      { q: "Vilken kvalitet på choklad används?", a: "Premium belgisk choklad — mjölk, mörk och vit." },
      { q: "Kan jag beställa med fyrfärgstryck?", a: "Ja, fyrfärgstryck direkt på chokladen. Livsmedelssäkert." },
      { q: "Vilka evenemang passar det för?", a: "Konferenser, utställningar, kundmöten, julklappar, jubileer." },
      { q: "Levererar ni utanför Lettland?", a: "Ja, till över 30 länder." },
    ],
  },
  no: {
    heading: "Ofte stilte spørsmål",
    items: [
      { q: "Hva er minstebestillingen?", a: "Minstebestillingen er 50 stykker." },
      { q: "Hvor lang tid tar produksjonen?", a: "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss." },
      { q: "Hvilken kvalitet på sjokolade brukes?", a: "Premium belgisk sjokolade — melk, mørk og hvit." },
      { q: "Kan jeg bestille med fullfarge trykk?", a: "Ja, fullfarge trykk direkte på sjokoladen. Matsikkert." },
      { q: "Hvilke arrangementer passer det for?", a: "Konferanser, utstillinger, kundemøter, julegaver, jubileer." },
      { q: "Leverer dere utenfor Latvia?", a: "Ja, til over 30 land." },
    ],
  },
  fi: {
    heading: "Usein kysytyt kysymykset",
    items: [
      { q: "Mikä on minimitilaus?", a: "Minimitilaus on 50 kappaletta." },
      { q: "Kuinka kauan tuotanto kestää?", a: "Tuotanto ja toimitus sopimuksen mukaan. Erittäin kiireelliset tilaukset voidaan mahdollisesti valmistaa ja toimittaa yhdessä päivässä — varmista mahdollisuus meiltä." },
      { q: "Mitä laatua suklaata käytetään?", a: "Premium belgialaista suklaata — maito, tumma ja valko." },
      { q: "Voinko tilata täysväripainatuksella?", a: "Kyllä, suoraan suklaan pinnalle. Elintarviketurvallista." },
      { q: "Mihin tapahtumiin se sopii?", a: "Konferenssit, messut, asiakastapaamiset, joululahjat, juhlat." },
      { q: "Toimitatteko Latvian ulkopuolelle?", a: "Kyllä, yli 30 maahan." },
    ],
  },
  da: {
    heading: "Ofte stilte spørsmål",
    items: [
      { q: "Hva er minstebestillingen?", a: "Minstebestillingen er 50 stykker." },
      { q: "Hvor lang tid tar produksjonen?", a: "Produksjon og levering etter avtale. For svært hastende bestillinger kan produksjon og levering også være mulig innen én dag — avklar muligheten med oss." },
      { q: "Hvilken kvalitet på sjokolade brukes?", a: "Premium belgisk sjokolade — melk, mørk og hvit." },
      { q: "Kan jeg bestille med fullfarge trykk?", a: "Ja, fullfarge trykk direkte på sjokoladen. Matsikkert." },
      { q: "Hvilke arrangementer passer det for?", a: "Konferanser, utstillinger, kundemøter, julegaver, jubileer." },
      { q: "Leverer dere utenfor Latvia?", a: "Ja, til over 30 land." },
    ],
  },
});

export const ideasContent: Record<Lang, { subtitle: string; heading: string; items: { emoji: string; title: string; description: string; path: string }[] }> = addNewLangs({
  lv: {
    subtitle: "Idejas un risinājumi",
    heading: "Idejas korporatīvajām dāvanām",
    items: [
      { emoji: "🍫", title: "Šokolādes ar logo uzņēmumiem", description: "Personalizētas šokolādes ar Jūsu uzņēmuma logo — elegants veids izcelt zīmolu.", path: "/sokolades-ar-logo" },
      { emoji: "🎄", title: "Ziemassvētku korporatīvās šokolādes", description: "Ekskluzīvas svētku dāvanas klientiem un partneriem ar Jūsu logo.", path: "/ziemassvetku-korporativas-sokolades" },
      { emoji: "🎁", title: "Reklāmas šokolāde ar apdruku", description: "Efektīvs promo produkts izstādēm, konferencēm un pasākumiem.", path: "/reklamas-sokolade" },
      { emoji: "🏢", title: "Šokolādes klientu dāvanām", description: "Premium dāvanu idejas Jūsu biznesa partneriem un klientiem.", path: "/sokolades-klientu-davanam" },
    ],
  },
  en: {
    subtitle: "Ideas and solutions",
    heading: "Corporate gift ideas",
    items: [
      { emoji: "🍫", title: "Chocolate with company logo", description: "Personalized chocolate with your logo — an elegant way to highlight your brand.", path: "/en/chocolate-with-logo" },
      { emoji: "🎄", title: "Christmas corporate chocolate", description: "Exclusive holiday gifts for clients and partners with your logo.", path: "/en/christmas-corporate-chocolate" },
      { emoji: "🎁", title: "Promotional chocolate", description: "Effective promo product for exhibitions, conferences, and events.", path: "/en/promotional-chocolate" },
      { emoji: "🏢", title: "Chocolate for client gifts", description: "Premium gift ideas for your business partners and clients.", path: "/en/client-gifts" },
    ],
  },
  ru: {
    subtitle: "Идеи и решения",
    heading: "Идеи корпоративных подарков",
    items: [
      { emoji: "🍫", title: "Шоколад с логотипом компании", description: "Персонализированный шоколад с логотипом — элегантный способ выделить бренд.", path: "/ru/shokolad-s-logotipom" },
      { emoji: "🎄", title: "Рождественский корпоративный шоколад", description: "Эксклюзивные праздничные подарки клиентам и партнёрам с логотипом.", path: "/ru/rozhdestvenskij-shokolad" },
      { emoji: "🎁", title: "Рекламный шоколад", description: "Эффективный промо-продукт для выставок, конференций и мероприятий.", path: "/ru/reklamniy-shokolad" },
      { emoji: "🏢", title: "Шоколад для подарков клиентам", description: "Премиум идеи подарков для бизнес-партнёров и клиентов.", path: "/ru/podarki-klientam" },
    ],
  },
  et: {
    subtitle: "Ideed ja lahendused",
    heading: "Korporatiivkingituste ideed",
    items: [
      { emoji: "🍫", title: "Šokolaad ettevõtte logoga", description: "Personaliseeritud šokolaad teie logoga — elegantne viis brändi esile tõsta.", path: "/et/sokolaad-logoga" },
      { emoji: "🎄", title: "Jõulu korporatiivne šokolaad", description: "Eksklusivsed pühade kingitused klientidele ja partneritele.", path: "/et/joulu-sokolaad" },
      { emoji: "🎁", title: "Reklaamšokolaad", description: "Tõhus reklaamtoode messidele, konverentsidele ja üritustele.", path: "/et/reklaam-sokolaad" },
      { emoji: "🏢", title: "Šokolaad kliendikingitusteks", description: "Premium kinkeideed äripartneritele ja klientidele.", path: "/et/kingitused-klientidele" },
    ],
  },
  lt: {
    subtitle: "Idėjos ir sprendimai",
    heading: "Korporatyvinių dovanų idėjos",
    items: [
      { emoji: "🍫", title: "Šokoladas su įmonės logotipu", description: "Personalizuotas šokoladas su logotipu — elegantiškas būdas pabrėžti prekės ženklą.", path: "/lt/sokoladas-su-logotipu" },
      { emoji: "🎄", title: "Kalėdinis korporatyvinis šokoladas", description: "Eksklusivinės šventinės dovanos klientams ir partneriams.", path: "/lt/kaledinis-sokoladas" },
      { emoji: "🎁", title: "Reklaminis šokoladas", description: "Efektyvus reklaminis produktas parodoms, konferencijoms ir renginiams.", path: "/lt/reklaminis-sokoladas" },
      { emoji: "🏢", title: "Šokoladas dovanoms klientams", description: "Premium dovanų idėjos verslo partneriams ir klientams.", path: "/lt/dovanos-klientams" },
    ],  },
  sv: {
    subtitle: "Idéer och lösningar",
    heading: "Företagspresentidéer",
    items: [
      { emoji: "🍫", title: "Choklad med logotyp", description: "Personlig choklad — elegant varumärkesbyggande.", path: "/en/chocolate-with-logo" },
      { emoji: "🎄", title: "Julchoklad", description: "Exklusiva julpresenter med logotyp.", path: "/en/christmas-corporate-chocolate" },
      { emoji: "🎁", title: "Reklamchoklad", description: "Effektiv för mässor och evenemang.", path: "/en/promotional-chocolate" },
      { emoji: "🏢", title: "Kundpresenter", description: "Premium idéer för affärspartners.", path: "/en/client-gifts" },
    ],
  },
  no: {
    subtitle: "Ideer og løsninger",
    heading: "Bedriftsgaveidéer",
    items: [
      { emoji: "🍫", title: "Sjokolade med logo", description: "Personlig sjokolade — elegant merkevarebygging.", path: "/en/chocolate-with-logo" },
      { emoji: "🎄", title: "Julesjokolade", description: "Eksklusive julegaver med logo.", path: "/en/christmas-corporate-chocolate" },
      { emoji: "🎁", title: "Reklamesjokolade", description: "Effektivt for messer og arrangementer.", path: "/en/promotional-chocolate" },
      { emoji: "🏢", title: "Kundegaver", description: "Premium idéer for forretningspartnere.", path: "/en/client-gifts" },
    ],
  },
  fi: {
    subtitle: "Ideat ja ratkaisut",
    heading: "Yrityslahjaideat",
    items: [
      { emoji: "🍫", title: "Suklaa logolla", description: "Personoitu suklaa — tyylikäs brändiviestintä.", path: "/en/chocolate-with-logo" },
      { emoji: "🎄", title: "Joulusuklaa", description: "Eksklusiiviset joululahjat logolla.", path: "/en/christmas-corporate-chocolate" },
      { emoji: "🎁", title: "Mainossuklaa", description: "Tehokas messuille ja tapahtumiin.", path: "/en/promotional-chocolate" },
      { emoji: "🏢", title: "Asiakaslahjat", description: "Premium ideat liikekumppaneille.", path: "/en/client-gifts" },
    ],
  },
  da: {
    subtitle: "Ideer og løsninger",
    heading: "Bedriftsgaveidéer",
    items: [
      { emoji: "🍫", title: "Sjokolade med logo", description: "Personlig sjokolade — elegant merkevarebygging.", path: "/en/chocolate-with-logo" },
      { emoji: "🎄", title: "Julesjokolade", description: "Eksklusive julegaver med logo.", path: "/en/christmas-corporate-chocolate" },
      { emoji: "🎁", title: "Reklamesjokolade", description: "Effektivt for messer og arrangementer.", path: "/en/promotional-chocolate" },
      { emoji: "🏢", title: "Kundegaver", description: "Premium idéer for forretningspartnere.", path: "/en/client-gifts" },
    ],
  },
});

export const useCasesContent: Record<Lang, { subtitle: string; heading: string; ctaLabel: string; items: { title: string; desc: string; link: string; linkLabel: string }[] }> = addNewLangs({
  lv: {
    subtitle: "Lietojuma scenāriji",
    heading: "Kur uzņēmumi izmanto šokolādes ar logo",
    ctaLabel: "Saņemt piedāvājumu",
    items: [
      { title: "Ekskluzīvas korporatīvās dāvanas klientiem", desc: "Ekskluzīvas korporatīvās dāvanas klientiem ar logo — lai klienti atceras Jūsu uzņēmumu ar pozitīvām emocijām.", link: "/sokolades-klientu-davanam", linkLabel: "Uzzināt vairāk →" },
      { title: "Reklāmas saldumi izstādēm un konferencēm", desc: "Kompaktas šokolādes tāfelītes ar logo — ideāli reklāmas saldumi izstādēm un konferencēm, semināriem un biznesa pasākumiem.", link: "/sokolades-konferencem", linkLabel: "Uzzināt vairāk →" },
      { title: "Personalizēta šokolāde partneru sveikšanai", desc: "Personalizēta šokolāde biznesa partneru sveikšanai — premium dāvanu komplekti, kas stiprina attiecības. Oriģinālas dāvanas sadarbības partneriem svētkos.", link: "/sokolades-partneru-davanam", linkLabel: "Uzzināt vairāk →" },
      { title: "Ziemassvētku dāvanām", desc: "Svētku dizains ar Jūsu logo — populārākā korporatīvā dāvana gada nogalē. Personalizētas konfekšu kastes uzņēmuma jubilejai un svētkiem.", link: "/ziemassvetku-korporativas-sokolades", linkLabel: "Uzzināt vairāk →" },
    ],
  },
  en: {
    subtitle: "Use cases",
    heading: "Where companies use chocolate with logo",
    ctaLabel: "Get a quote",
    items: [
      { title: "Client gifts", desc: "Elegant chocolate with your logo — so clients remember your company with positive emotions.", link: "/en/client-gifts", linkLabel: "Learn more →" },
      { title: "Conferences and events", desc: "Compact chocolate bars with logo — ideal for exhibitions, seminars, and business events.", link: "/en/conference-chocolate", linkLabel: "Learn more →" },
      { title: "Partner greetings", desc: "Premium chocolate gift sets that strengthen business relationships and create a professional impression.", link: "/en/partner-gifts", linkLabel: "Learn more →" },
      { title: "Christmas gifts", desc: "Festive design with your logo — the most popular corporate gift at year-end for clients and employees.", link: "/en/christmas-corporate-chocolate", linkLabel: "Learn more →" },
    ],
  },
  ru: {
    subtitle: "Сценарии использования",
    heading: "Где компании используют шоколад с логотипом",
    ctaLabel: "Получить предложение",
    items: [
      { title: "Подарки клиентам", desc: "Элегантный шоколад с логотипом — чтобы клиенты запомнили вашу компанию с позитивными эмоциями.", link: "/ru/podarki-klientam", linkLabel: "Узнать больше →" },
      { title: "Конференции и мероприятия", desc: "Компактные шоколадные плитки с логотипом — идеальны для выставок, семинаров и деловых мероприятий.", link: "/ru/shokolad-dlya-konferencij", linkLabel: "Узнать больше →" },
      { title: "Поздравления партнёрам", desc: "Премиум шоколадные подарочные наборы, укрепляющие деловые отношения и создающие профессиональное впечатление.", link: "/ru/podarki-partneram", linkLabel: "Узнать больше →" },
      { title: "Рождественские подарки", desc: "Праздничный дизайн с логотипом — самый популярный корпоративный подарок на конец года.", link: "/ru/rozhdestvenskij-shokolad", linkLabel: "Узнать больше →" },
    ],
  },
  et: {
    subtitle: "Kasutusvõimalused",
    heading: "Kus ettevõtted kasutavad šokolaadi logoga",
    ctaLabel: "Saada päring",
    items: [
      { title: "Kliendikingitused", desc: "Elegantne šokolaad teie logoga — et kliendid mäletaks teie ettevõtet positiivsete emotsioonidega.", link: "/et/kingitused-klientidele", linkLabel: "Loe lähemalt →" },
      { title: "Konverentsid ja üritused", desc: "Kompaktsed šokolaadid logoga — ideaalsed messidele, seminaridele ja äriüritustele.", link: "/et/konverentsi-sokolaad", linkLabel: "Loe lähemalt →" },
      { title: "Partnerite tervitused", desc: "Premium šokolaadi kinkekomplektid, mis tugevdavad ärisuhteid ja loovad professionaalse mulje.", link: "/et/kingitused-partneritele", linkLabel: "Loe lähemalt →" },
      { title: "Jõulukingitused", desc: "Pidulik disain teie logoga — populaarseim korporatiivkingitus aasta lõpus.", link: "/et/joulu-sokolaad", linkLabel: "Loe lähemalt →" },
    ],
  },
  lt: {
    subtitle: "Panaudojimo atvejai",
    heading: "Kur įmonės naudoja šokoladą su logotipu",
    ctaLabel: "Gauti pasiūlymą",
    items: [
      { title: "Dovanos klientams", desc: "Elegantiškas šokoladas su logotipu — kad klientai prisimintų jūsų įmonę su teigiamomis emocijomis.", link: "/lt/dovanos-klientams", linkLabel: "Sužinoti daugiau →" },
      { title: "Konferencijos ir renginiai", desc: "Kompaktiški šokolado plyteliai su logotipu — idealūs parodoms, seminarams ir verslo renginiams.", link: "/lt/sokoladas-konferencijoms", linkLabel: "Sužinoti daugiau →" },
      { title: "Sveikinimas partneriams", desc: "Premium šokolado dovanų rinkiniai, stiprinantys verslo santykius.", link: "/lt/dovanos-partneriams", linkLabel: "Sužinoti daugiau →" },
      { title: "Kalėdinės dovanos", desc: "Šventinis dizainas su logotipu — populiariausia korporatyvinė dovana metų pabaigoje.", link: "/lt/kaledinis-sokoladas", linkLabel: "Sužinoti daugiau →" },
    ],  },
  sv: {
    subtitle: "Användningsområden",
    heading: "Var företag använder choklad med logotyp",
    ctaLabel: "Begär offert",
    items: [
      { title: "Kundpresenter", desc: "Elegant choklad med logotyp för positiva minnen.", link: "/en/client-gifts", linkLabel: "Läs mer →" },
      { title: "Konferenser", desc: "Kompakta chokladkakor för mässor och seminarier.", link: "/en/conference-chocolate", linkLabel: "Läs mer →" },
      { title: "Partnerhälsningar", desc: "Premium presentset som stärker affärsrelationer.", link: "/en/partner-gifts", linkLabel: "Läs mer →" },
      { title: "Julklappar", desc: "Festlig design — populäraste företagspresenten.", link: "/en/christmas-corporate-chocolate", linkLabel: "Läs mer →" },
    ],
  },
  no: {
    subtitle: "Bruksområder",
    heading: "Hvor bedrifter bruker sjokolade med logo",
    ctaLabel: "Be om tilbud",
    items: [
      { title: "Kundegaver", desc: "Elegant sjokolade med logo for positive minner.", link: "/en/client-gifts", linkLabel: "Les mer →" },
      { title: "Konferanser", desc: "Kompakte sjokoladeplater for messer og seminarer.", link: "/en/conference-chocolate", linkLabel: "Les mer →" },
      { title: "Partnerhilsener", desc: "Premium gavesett som styrker forretningsrelasjoner.", link: "/en/partner-gifts", linkLabel: "Les mer →" },
      { title: "Julegaver", desc: "Festlig design — mest populære bedriftsgaven.", link: "/en/christmas-corporate-chocolate", linkLabel: "Les mer →" },
    ],
  },
  fi: {
    subtitle: "Käyttökohteet",
    heading: "Missä yritykset käyttävät suklaata logolla",
    ctaLabel: "Pyydä tarjous",
    items: [
      { title: "Asiakaslahjat", desc: "Tyylikäs suklaa logolla positiivisiin muistoihin.", link: "/en/client-gifts", linkLabel: "Lue lisää →" },
      { title: "Konferenssit", desc: "Kompaktit suklaalevyt messuille ja seminaareihin.", link: "/en/conference-chocolate", linkLabel: "Lue lisää →" },
      { title: "Kumppanitervehdykset", desc: "Premium lahjasetit liikesuhteisiin.", link: "/en/partner-gifts", linkLabel: "Lue lisää →" },
      { title: "Joululahjat", desc: "Juhlasuunnittelu — suosituin yrityslahja.", link: "/en/christmas-corporate-chocolate", linkLabel: "Lue lisää →" },
    ],
  },
  da: {
    subtitle: "Bruksområder",
    heading: "Hvor bedrifter bruker sjokolade med logo",
    ctaLabel: "Be om tilbud",
    items: [
      { title: "Kundegaver", desc: "Elegant sjokolade med logo for positive minner.", link: "/en/client-gifts", linkLabel: "Les mer →" },
      { title: "Konferanser", desc: "Kompakte sjokoladeplater for messer og seminarer.", link: "/en/conference-chocolate", linkLabel: "Les mer →" },
      { title: "Partnerhilsener", desc: "Premium gavesett som styrker forretningsrelasjoner.", link: "/en/partner-gifts", linkLabel: "Les mer →" },
      { title: "Julegaver", desc: "Festlig design — mest populære bedriftsgaven.", link: "/en/christmas-corporate-chocolate", linkLabel: "Les mer →" },
    ],
  },
});

export const ctaContent: Record<Lang, { heading: string; description: string; button: string; inquiryButton: string }> = addNewLangs({
  lv: {
    heading: "Saņemiet bezmaksas dizaina apskati",
    description: "Nosūtiet mums savu logo, un mēs sagatavosim personalizētu šokolādes dizaina apskati 24h laikā — pilnīgi bez maksas.",
    button: "Saņemt bezmaksas apskati",
    inquiryButton: "Aizpildīt pieteikumu",
  },
  en: {
    heading: "Get a free design preview",
    description: "Send us your logo and we'll prepare a personalized chocolate design preview within 24 hours — completely free.",
    button: "Get free preview",
    inquiryButton: "Submit inquiry",
  },
  ru: {
    heading: "Получите бесплатный макет дизайна",
    description: "Отправьте нам свой логотип, и мы подготовим персонализированный макет шоколада в течение 24 часов — совершенно бесплатно.",
    button: "Получить бесплатный макет",
    inquiryButton: "Заполнить заявку",
  },
  et: {
    heading: "Saage tasuta disaini eelvaade",
    description: "Saatke meile oma logo ja me valmistame personaliseeritud šokolaadi disaini eelvaate 24 tunni jooksul — täiesti tasuta.",
    button: "Saada tasuta eelvaade",
    inquiryButton: "Täida taotlus",
  },
  lt: {
    heading: "Gaukite nemokamą dizaino peržiūrą",
    description: "Atsiųskite mums savo logotipą ir mes paruošime personalizuotą šokolado dizaino peržiūrą per 24 valandas — visiškai nemokamai.",
    button: "Gauti nemokamą peržiūrą",
    inquiryButton: "Pildyti užklausą",  },
  sv: {
    heading: "Få en gratis designförhandsvisning",
    description: "Skicka oss din logotyp så förbereder vi en personlig chokladdesign inom 24 timmar — helt gratis.",
    button: "Få gratis förhandsvisning",
    inquiryButton: "Skicka förfrågan",
  },
  no: {
    heading: "Få en gratis designforhåndsvisning",
    description: "Send oss logoen din, og vi forbereder en personlig sjokoladedesign innen 24 timer — helt gratis.",
    button: "Få gratis forhåndsvisning",
    inquiryButton: "Send forespørsel",
  },
  fi: {
    heading: "Saa ilmainen suunnitelman esikatselu",
    description: "Lähetä meille logosi ja valmistelemme personoidun suklaadesignin 24 tunnissa — täysin ilmaiseksi.",
    button: "Saa ilmainen esikatselu",
    inquiryButton: "Lähetä tiedustelu",
  },
  da: {
    heading: "Få en gratis designforhåndsvisning",
    description: "Send oss logoen din, og vi forbereder en personlig sjokoladedesign innen 24 timer — helt gratis.",
    button: "Få gratis forhåndsvisning",
    inquiryButton: "Send forespørsel",
  },
});

export const seoContent: Record<Lang, { heading: string; paragraphs: { text: string; links?: { text: string; to: string }[] }[] }> = addNewLangs({
  lv: {
    heading: "Kāpēc izvēlēties Luxury Chocolate savam uzņēmumam?",
    paragraphs: [
      { text: "Mūsu {link1} ir viena no populārākajām korporatīvajām dāvanām, kas vēlas radīt pozitīvu iespaidu uz klientiem un partneriem. Personalizēta šokolāde ar uzņēmuma logo apvieno izsmalcinātu garšu ar efektīvu zīmola komunikāciju.", links: [{ text: "šokolādes ar logo uzņēmumiem", to: "/sokolades-ar-logo" }] },
      { text: "Uzņēmumi bieži izmanto šokolādes ar apdruku dažādos biznesa pasākumos — konferencēs, izstādēs, klientu tikšanās reizēs. Īpaši populāri ir {link1}, kā arī {link2} svētku sezonā.", links: [{ text: "reklāmas saldumi izstādēm un konferencēm", to: "/reklamas-sokolade" }, { text: "Ziemassvētku korporatīvās šokolādes", to: "/ziemassvetku-korporativas-sokolades" }] },
      { text: "Mēs piedāvājam premium kvalitātes šokolādes ar personalizētu apdruku, kas pielāgota Jūsu uzņēmuma logo, krāsām un dizainam. Šokolādes var izmantot gan kā reklāmas dāvanas, gan kā {link1}.", links: [{ text: "ekskluzīvas korporatīvās dāvanas klientiem ar logo", to: "/sokolades-klientu-davanam" }] },
      { text: "Mūsu piedāvājumā ietilpst arī personalizēta šokolāde biznesa partneru sveikšanai, oriģinālas dāvanas sadarbības partneriem svētkos, kā arī beļģu šokolādes dāvanu komplekti ar piegādi visā Latvijā. Šokolāde ar logo pasūtījums no 1 gabala — mēs nodrošinām korporatīvo dāvanu izgatavošana pēc vienošanās un bezmaksas dizaina skices korporatīvajām dāvanām." },
      { text: "Specifisku pasākumu vajadzībām piedāvājam arī {link1} un logo, personalizētas konfekšu kastes uzņēmuma jubilejai, premium dāvanu grozi ar beļģu šokolādi, kā arī individuāla dizaina {link2}.", links: [{ text: "šokolādes grāmata ar magnētisko aizdari", to: "/sokolades-gramata" }, { text: "šokolādes dekori desertiem", to: "/sokolade-pie-kafijas" }] },
    ],
  },
  en: {
    heading: "Custom chocolate with logo for businesses",
    paragraphs: [
      { text: "Our {link1} are one of the most popular corporate gifts to create a positive impression on clients and partners. Personalized chocolate with your company logo combines exquisite taste with effective brand communication.", links: [{ text: "custom chocolates with logo", to: "/en/chocolate-with-logo" }] },
      { text: "Companies frequently use branded chocolate at various business events — conferences, exhibitions, and client meetings. Especially popular are {link1} for exhibitions and events, as well as {link2} during the holiday season.", links: [{ text: "promotional chocolate with logo", to: "/en/promotional-chocolate" }, { text: "Christmas corporate chocolate", to: "/en/christmas-corporate-chocolate" }] },
      { text: "We offer premium quality chocolate with personalized printing, customized to your company logo, colors, and design. Chocolates can be used both as promotional gifts and as exclusive {link1}.", links: [{ text: "corporate gifts for clients and partners", to: "/en/client-gifts" }] },
      { text: "Chocolate with logo is an effective way to make your corporate gift unforgettable while increasing brand recognition." },
    ],
  },
  ru: {
    heading: "Шоколад с логотипом для бизнеса",
    paragraphs: [
      { text: "Наш {link1} — один из самых популярных корпоративных подарков для создания позитивного впечатления на клиентов и партнёров. Персонализированный шоколад с логотипом компании сочетает изысканный вкус с эффективной коммуникацией бренда.", links: [{ text: "шоколад с логотипом компании", to: "/ru/shokolad-s-logotipom" }] },
      { text: "Компании часто используют брендированный шоколад на деловых мероприятиях — конференциях, выставках и встречах с клиентами. Особенно популярен {link1} для выставок и мероприятий, а также {link2} в праздничный сезон.", links: [{ text: "рекламный шоколад с логотипом", to: "/ru/reklamniy-shokolad" }, { text: "рождественский корпоративный шоколад", to: "/ru/rozhdestvenskij-shokolad" }] },
      { text: "Мы предлагаем премиум шоколад с персонализированной печатью — логотип, цвета и дизайн вашей компании. Шоколад можно использовать как рекламные подарки и как эксклюзивные {link1}.", links: [{ text: "корпоративные подарки клиентам и партнёрам", to: "/ru/podarki-klientam" }] },
      { text: "Шоколад с логотипом — эффективный способ сделать корпоративный подарок незабываемым и повысить узнаваемость бренда." },
    ],
  },
  et: {
    heading: "Šokolaad logoga ettevõtetele",
    paragraphs: [
      { text: "Meie {link1} on üks populaarsemaid korporatiivkingitusi, mis loovad positiivse mulje klientidele ja partneritele. Personaliseeritud šokolaad ettevõtte logoga ühendab peenkeelset maitset ja tõhusat brändikommunikatsiooni.", links: [{ text: "šokolaad ettevõtte logoga", to: "/et/sokolaad-logoga" }] },
      { text: "Ettevõtted kasutavad sageli bränditud šokolaadi erinevatel äriüritustel — konverentsidel, messidel ja klientide kohtumistel. Eriti populaarsed on {link1} messidele ja üritustele, samuti {link2} pühade hooajal.", links: [{ text: "reklaamšokolaad logoga", to: "/et/reklaam-sokolaad" }, { text: "jõulu korporatiivne šokolaad", to: "/et/joulu-sokolaad" }] },
      { text: "Pakume premium kvaliteediga šokolaadi personaliseeritud trükiga, mis on kohandatud teie ettevõtte logo, värvide ja disainiga. Šokolaade saab kasutada nii reklaamkingitustena kui ka eksklusivsete {link1}.", links: [{ text: "korporatiivkingitustena klientidele ja partneritele", to: "/et/kingitused-klientidele" }] },
      { text: "Šokolaad logoga on tõhus viis muuta oma ettevõtte kingitus unustamatuks ja samal ajal suurendada brändi tuntust." },
    ],
  },
  lt: {
    heading: "Šokoladas su logotipu verslui",
    paragraphs: [
      { text: "Mūsų {link1} — vienas populiariausių korporatyvinių dovanų, kuriančių teigiamą įspūdį klientams ir partneriams. Personalizuotas šokoladas su įmonės logotipu sujungia rafinuotą skonį su efektyvia prekės ženklo komunikacija.", links: [{ text: "šokoladas su įmonės logotipu", to: "/lt/sokoladas-su-logotipu" }] },
      { text: "Įmonės dažnai naudoja firminį šokoladą įvairiuose verslo renginiuose — konferencijose, parodose ir susitikimuose su klientais. Ypač populiarus {link1} parodoms ir renginiams, taip pat {link2} švenčių sezonu.", links: [{ text: "reklaminis šokoladas su logotipu", to: "/lt/reklaminis-sokoladas" }, { text: "kalėdinis korporatyvinis šokoladas", to: "/lt/kaledinis-sokoladas" }] },
      { text: "Siūlome premium kokybės šokoladą su personalizuota spauda, pritaikyta jūsų įmonės logotipui, spalvoms ir dizainui. Šokoladą galima naudoti tiek kaip reklaminę dovaną, tiek kaip eksklusivinę {link1}.", links: [{ text: "korporatyvinę dovaną klientams ir partneriams", to: "/lt/dovanos-klientams" }] },
      { text: "Šokoladas su logotipu — efektyvus būdas padaryti korporatyvinę dovaną neužmirštamą ir kartu padidinti prekės ženklo atpažįstamumą." },
    ],  },
  sv: {
    heading: "Anpassad choklad med logotyp för företag",
    paragraphs: [
      { text: "Vår {link1} är en av de mest populära företagspresenterna.", links: [{ text: "anpassad choklad med logotyp", to: "/en/chocolate-with-logo" }] },
      { text: "Företag använder varumärkeschoklad vid affärsevenemang. Populärt är {link1} samt {link2}.", links: [{ text: "reklamchoklad", to: "/en/promotional-chocolate" }, { text: "julchoklad", to: "/en/christmas-corporate-chocolate" }] },
      { text: "Premium choklad med personligt tryck anpassat till ditt företag. Både reklamgåvor och exklusiva {link1}.", links: [{ text: "företagspresenter", to: "/en/client-gifts" }] },
      { text: "Choklad med logotyp — ett effektivt sätt att göra din företagspresent oförglömlig." },
    ],
  },
  no: {
    heading: "Tilpasset sjokolade med logo for bedrifter",
    paragraphs: [
      { text: "Vår {link1} er en av de mest populære bedriftsgavene.", links: [{ text: "tilpasset sjokolade med logo", to: "/en/chocolate-with-logo" }] },
      { text: "Bedrifter bruker merkevare-sjokolade på arrangementer. Populært er {link1} samt {link2}.", links: [{ text: "reklamesjokolade", to: "/en/promotional-chocolate" }, { text: "julesjokolade", to: "/en/christmas-corporate-chocolate" }] },
      { text: "Premium sjokolade med personlig trykk. Både reklamegaver og eksklusive {link1}.", links: [{ text: "bedriftsgaver", to: "/en/client-gifts" }] },
      { text: "Sjokolade med logo — en effektiv måte å gjøre bedriftsgaven uforglemmelig." },
    ],
  },
  fi: {
    heading: "Personoitu suklaa logolla yrityksille",
    paragraphs: [
      { text: "Meidän {link1} on yksi suosituimmista yrityslahjoista.", links: [{ text: "personoitu suklaa logolla", to: "/en/chocolate-with-logo" }] },
      { text: "Yritykset käyttävät brändisuklaa tapahtumissa. Suosittua on {link1} sekä {link2}.", links: [{ text: "mainossuklaa", to: "/en/promotional-chocolate" }, { text: "joulusuklaa", to: "/en/christmas-corporate-chocolate" }] },
      { text: "Premium suklaa personoidulla painatuksella. Sekä mainoslahjana että eksklusiivisena {link1}.", links: [{ text: "yrityslahja", to: "/en/client-gifts" }] },
      { text: "Suklaa logolla — tehokas tapa tehdä yrityslahjasta unohtumaton." },
    ],
  },
  da: {
    heading: "Tilpasset sjokolade med logo for bedrifter",
    paragraphs: [
      { text: "Vår {link1} er en av de mest populære bedriftsgavene.", links: [{ text: "tilpasset sjokolade med logo", to: "/en/chocolate-with-logo" }] },
      { text: "Bedrifter bruker merkevare-sjokolade på arrangementer. Populært er {link1} samt {link2}.", links: [{ text: "reklamesjokolade", to: "/en/promotional-chocolate" }, { text: "julesjokolade", to: "/en/christmas-corporate-chocolate" }] },
      { text: "Premium sjokolade med personlig trykk. Både reklamegaver og eksklusive {link1}.", links: [{ text: "bedriftsgaver", to: "/en/client-gifts" }] },
      { text: "Sjokolade med logo — en effektiv måte å gjøre bedriftsgaven uforglemmelig." },
    ],
  },
});

export const heroContent: Record<Lang, { title1: string; title2: string; subtitle: string; tagline: string; ctaButton: string; formButton: string; pricesButton: string }> = addNewLangs({
  lv: { title1: "Ekskluzīva šokolāde ar logo", title2: "un premium korporatīvās dāvanas", subtitle: "Personalizētas reklāmas šokolādes — roku darbs no Beļģu šokolādes", tagline: "Šokolādes tiešā apdruka uzņēmumu brenda popularizēšanai — uzdruka ar šokolādes krāsām uz šokolādes", ctaButton: "Bezmaksas dizaina apskate", formButton: "Aizpildīt pieteikumu", pricesButton: "Cenas" },
  en: { title1: "Exclusive Chocolate with Logo", title2: "& Corporate Gifts", subtitle: "Personalized Promotional Chocolates — Custom Hand Made from Belgian Chocolate", tagline: "Direct chocolate printing for corporate brand promotion — printed with chocolate colors on chocolate", ctaButton: "Free design preview", formButton: "Fill in the form", pricesButton: "Prices" },
  ru: { title1: "Эксклюзивный шоколад с логотипом", title2: "и корпоративные подарки", subtitle: "Персонализированный рекламный шоколад — ручная работа из бельгийского шоколада", tagline: "Прямая печать на шоколаде для продвижения корпоративного бренда — печать шоколадными красками по шоколаду", ctaButton: "Бесплатный макет дизайна", formButton: "Заполнить заявку", pricesButton: "Цены" },
  et: { title1: "Eksklusiivne šokolaad logoga", title2: "ja ärikingitused", subtitle: "Personaliseeritud reklaamšokolaad — käsitööna valmistatud Belgia šokolaadist", tagline: "Otsetrükk šokolaadile ettevõtte brändi reklaamimiseks — trükk šokolaadivärvidega šokolaadile", ctaButton: "Tasuta disaini eelvaade", formButton: "Täida taotlus", pricesButton: "Hinnad" },
  lt: { title1: "Ekskluzyvinis šokoladas su logotipu", title2: "ir korporatyvinės dovanos", subtitle: "Personalizuotas reklaminis šokoladas — rankų darbo iš belgiško šokolado", tagline: "Tiesioginis spausdinimas ant šokolado įmonės prekės ženklo reklamai — spaudinys šokolado spalvomis ant šokolado", ctaButton: "Nemokama dizaino peržiūra", formButton: "Užpildyti paraišką", pricesButton: "Kainos" },
  sv: { title1: "Exklusiv choklad med logotyp", title2: "& företagspresenter", subtitle: "Personlig reklamchoklad — handgjord av belgisk choklad", tagline: "Direkttryck på choklad för företagets varumärkesfrämjande — tryck med chokladfärger på choklad", ctaButton: "Gratis designförhandsvisning", formButton: "Fyll i formuläret", pricesButton: "Priser" },
  no: { title1: "Eksklusiv sjokolade med logo", title2: "& bedriftsgaver", subtitle: "Personlig reklamesjokolade — håndlaget av belgisk sjokolade", tagline: "Direkte trykk på sjokolade for bedriftens merkevarefremming — trykk med sjokoladefarger på sjokolade", ctaButton: "Gratis designforhåndsvisning", formButton: "Fyll ut skjemaet", pricesButton: "Priser" },
  fi: { title1: "Eksklusiivinen suklaa logolla", title2: "& yrityslahjat", subtitle: "Personoitu mainossuklaa — käsintehtyä belgialaisesta suklaasta", tagline: "Suoratulostus suklaalle yrityksen brändin edistämiseksi — painatus suklaaväreillä suklaalle", ctaButton: "Ilmainen esikatselu", formButton: "Täytä lomake", pricesButton: "Hinnat" },
  da: { title1: "Eksklusiv chokolade med logo", title2: "& firmapresenter", subtitle: "Personlig reklamechokolade — håndlavet af belgisk chokolade", tagline: "Direkte tryk på chokolade til virksomhedens brandpromovering — tryk med chokoladefarver på chokolade", ctaButton: "Gratis designforhåndsvisning", formButton: "Udfyld formularen", pricesButton: "Priser" },
});

export const bookBoxContent: Record<Lang, { heading: string; subtitle: string; items: { title: string; description: string; alt: string }[] }> = addNewLangs({
  lv: {
    heading: "Šokolādes grāmata",
    subtitle: "Ekskluzīva dāvanu kastīte grāmatas formā ar magnētisku aizdari — personalizējama pilnībā.",
    items: [
      { title: "Šokolādes grāmata", description: "Eleganta dāvanu kastīte ar pilnkrāsu apdruku un magnētisku aizdari.", alt: "Šokolādes grāmata — dāvanu kastīte ar personalizētu vāciņu" },
      { title: "Elegants noformējums", description: "Pilnībā personalizējams vāciņa dizains — grāmatas vāks, ilustrācija vai logo.", alt: "Eleganti noformēta šokolādes grāmata ar individuālu dizainu" },
      { title: "Atvērta kastīte", description: "Magnētiskā aizdare rada grāmatas atvēršanas sajūtu — iekšā šokolādes glezniņa vai konfektes.", alt: "Atvērta šokolādes grāmata ar šokolādes saturu iekšpusē" },
      { title: "Konfektes kastītē", description: "Iekšpusē — šokolādes konfektes ar dažādiem pildījumiem premium noformējumā.", alt: "Šokolādes grāmata ar konfektēm iekšpusē" },
      { title: "Konkursa balva", description: "Šokolādes grāmata kā ekskluzīva balva konkursiem un pasākumiem — ar personalizētu dizainu.", alt: "Bērnu grāmatu konkursa balva — šokolādes grāmata ar grāmatas nosaukumu" },
    ],
  },
  en: {
    heading: "Chocolate Book Box",
    subtitle: "Exclusive gift box in book form with magnetic closure — fully customizable.",
    items: [
      { title: "Chocolate Book Box", description: "Elegant gift box with full-color printing and magnetic closure.", alt: "Chocolate book box — gift box with personalized cover" },
      { title: "Elegant design", description: "Fully customizable cover — book cover, illustration or logo.", alt: "Elegantly designed chocolate book box with custom design" },
      { title: "Open box", description: "Magnetic closure creates a book-opening experience — inside: chocolate painting or pralines.", alt: "Open chocolate book box with chocolate content inside" },
      { title: "Pralines inside", description: "Inside — chocolate pralines with various fillings in premium presentation.", alt: "Chocolate book box with pralines inside" },
      { title: "Contest prize", description: "Chocolate book box as an exclusive prize for contests and events — with personalized design.", alt: "Children's book contest prize — chocolate book box with book title" },
    ],
  },
  ru: {
    heading: "Шоколадная книга",
    subtitle: "Эксклюзивная подарочная коробка в форме книги с магнитной застёжкой — полностью персонализируемая.",
    items: [
      { title: "Шоколадная книга", description: "Элегантная подарочная коробка с полноцветной печатью и магнитной застёжкой.", alt: "Шоколадная книга — подарочная коробка с персонализированной обложкой" },
      { title: "Элегантный дизайн", description: "Полностью настраиваемый дизайн обложки — обложка книги, иллюстрация или логотип.", alt: "Элегантно оформленная шоколадная книга с индивидуальным дизайном" },
      { title: "Открытая коробка", description: "Магнитная застёжка создаёт ощущение открытия книги — внутри шоколадная картина или конфеты.", alt: "Открытая шоколадная книга с шоколадным содержимым внутри" },
      { title: "Конфеты внутри", description: "Внутри — шоколадные конфеты с различными начинками в премиум оформлении.", alt: "Шоколадная книга с конфетами внутри" },
      { title: "Приз конкурса", description: "Шоколадная книга как эксклюзивный приз для конкурсов и мероприятий — с персонализированным дизайном.", alt: "Приз конкурса детских книг — шоколадная книга с названием книги" },
    ],
  },
  et: {
    heading: "Šokolaadi raamat",
    subtitle: "Eksklusiivne kingituskarp raamatu kujul magnetilise sulguriga — täielikult kohandatav.",
    items: [
      { title: "Šokolaadi raamat", description: "Elegantne kingituskarp täisvärviprintimise ja magnetilise sulguriga.", alt: "Šokolaadi raamat — kingituskarp personaliseeritud kaanega" },
      { title: "Elegantne disain", description: "Täielikult kohandatav kaanedisain — raamatukaas, illustratsioon või logo.", alt: "Elegantselt disainitud šokolaadi raamat individuaalse disainiga" },
      { title: "Avatud karp", description: "Magnetiline sulgumine loob raamatu avamise kogemuse — sees: šokolaadimaaling või kommid.", alt: "Avatud šokolaadi raamat šokolaadesisuga sees" },
      { title: "Kommid sees", description: "Sees — šokolaadikommid erinevate täidistega premium esitluses.", alt: "Šokolaadi raamat kommidega sees" },
      { title: "Konkursi auhind", description: "Šokolaadi raamat kui eksklusiivne auhind konkurssidele ja üritustele — personaliseeritud disainiga.", alt: "Lasteraamatute konkursi auhind — šokolaadi raamat raamatu pealkirjaga" },
    ],
  },
  lt: {
    heading: "Šokolado knyga",
    subtitle: "Ekskluzivini dovanų dėžutė knygos forma su magnetiniu užsegimu — pilnai personalizuojama.",
    items: [
      { title: "Šokolado knyga", description: "Elegantiška dovanų dėžutė su pilnatvaizdžiu spausdintu ir magnetiniu užsegimu.", alt: "Šokolado knyga — dovanų dėžutė su personalizuotu viršeliu" },
      { title: "Elegantiškas dizainas", description: "Pilnai pritaikomas viršelio dizainas — knygos viršelis, iliustracija ar logotipas.", alt: "Elegantiška šokolado knyga su individualiu dizainu" },
      { title: "Atidaryta dėžutė", description: "Magnetinis uždarymas sukuria knygos atidarymo patirtį — viduje: šokolado paveikslas ar saldainiai.", alt: "Atidaryta šokolado knyga su šokolado turiniu viduje" },
      { title: "Saldainiai viduje", description: "Viduje — šokolado saldainiai su įvairiais įdarais premium pateikime.", alt: "Šokolado knyga su saldainiais viduje" },
      { title: "Konkurso prizas", description: "Šokolado knyga kaip ekskluzivinis prizas konkursams ir renginiams — su personalizuotu dizainu.", alt: "Vaikų knygų konkurso prizas — šokolado knyga su knygos pavadinimu" },
    ],  },
  sv: {
    heading: "Chokladbok",
    subtitle: "Exklusiv presentlåda i bokform med magnetlås — helt anpassningsbar.",
    items: [
      { title: "Chokladbok", description: "Elegant presentlåda med fyrfärgstryck och magnetlås.", alt: "Chokladbok med personligt omslag" },
      { title: "Elegant design", description: "Helt anpassningsbart omslag.", alt: "Elegant designad chokladbok" },
      { title: "Öppen låda", description: "Magnetlåset skapar en bokupplevelse.", alt: "Öppen chokladbok" },
      { title: "Praliner inuti", description: "Chokladpraliner med olika fyllningar.", alt: "Chokladbok med praliner" },
      { title: "Tävlingspris", description: "Exklusivt pris för tävlingar.", alt: "Tävlingspris chokladbok" },
    ],
  },
  no: {
    heading: "Sjokoladebok",
    subtitle: "Eksklusiv gaveeske i bokform med magnetlukking — fullt tilpassbar.",
    items: [
      { title: "Sjokoladebok", description: "Elegant gaveeske med fullfarge trykk og magnetlukking.", alt: "Sjokoladebok med personlig omslag" },
      { title: "Elegant design", description: "Fullt tilpassbart omslag.", alt: "Elegant designet sjokoladebok" },
      { title: "Åpen eske", description: "Magnetlukkingen skaper en bokopplevelse.", alt: "Åpen sjokoladebok" },
      { title: "Praliner inni", description: "Sjokoladepraliner med ulike fyllinger.", alt: "Sjokoladebok med praliner" },
      { title: "Konkurransepremie", description: "Eksklusiv premie for konkurranser.", alt: "Konkurransepremie sjokoladebok" },
    ],
  },
  fi: {
    heading: "Suklaakirja",
    subtitle: "Eksklusiivinen kirjanmuotoinen lahjalaatikko magneettisuljolla — täysin muokattavissa.",
    items: [
      { title: "Suklaakirja", description: "Elegantti lahjalaatikko täysväripainatuksella ja magneettisuljolla.", alt: "Suklaakirja personoidulla kannella" },
      { title: "Elegantti design", description: "Täysin muokattava kansi.", alt: "Elegantisti suunniteltu suklaakirja" },
      { title: "Avoin laatikko", description: "Magneettisuljin luo kirjan avaamiskokemuksen.", alt: "Avoin suklaakirja" },
      { title: "Praliinit sisällä", description: "Suklaapraliinit erilaisilla täytteillä.", alt: "Suklaakirja praliineilla" },
      { title: "Kilpailupalkinto", description: "Eksklusiivinen palkinto kilpailuihin.", alt: "Kilpailupalkinto suklaakirja" },
    ],
  },
  da: {
    heading: "Sjokoladebok",
    subtitle: "Eksklusiv gaveeske i bokform med magnetlukking — fullt tilpassbar.",
    items: [
      { title: "Sjokoladebok", description: "Elegant gaveeske med fullfarge trykk og magnetlukking.", alt: "Sjokoladebok med personlig omslag" },
      { title: "Elegant design", description: "Fullt tilpassbart omslag.", alt: "Elegant designet sjokoladebok" },
      { title: "Åpen eske", description: "Magnetlukkingen skaper en bokopplevelse.", alt: "Åpen sjokoladebok" },
      { title: "Praliner inni", description: "Sjokoladepraliner med ulike fyllinger.", alt: "Sjokoladebok med praliner" },
      { title: "Konkurransepremie", description: "Eksklusiv premie for konkurranser.", alt: "Konkurransepremie sjokoladebok" },
    ],
  },
});

export const cakeChocolateContent: Record<Lang, { heading: string; subtitle: string; items: { title: string; description: string; alt: string }[] }> = addNewLangs({
  lv: {
    heading: "Šokolādes kūkām un konditorejai",
    subtitle: "Logo šokolādes dekorācijas kūkām, cupcakes, eklēriem un citiem konditorejas izstrādājumiem.",
    items: [
      { title: "Logo cupcakes", description: "Šokolādes dekorācijas ar logo cupcake cepumiem — ideāli pasākumiem un viesmīlībai.", alt: "Cupcakes ar šokolādes logo dekorāciju King's College jubilejas pasākumam" },
      { title: "Mini šokolādes cupcakes", description: "Nelielas šokolādes plāksnītes ar logo vai vārdu — elegants akcents katram cupcake.", alt: "Cupcake ar personalizētu šokolādes mini dekorāciju" },
      { title: "Tartes un kūciņas", description: "Šokolādes logo uz tartēm un kūciņām — kafejnīcu un restorānu zīmola komunikācija.", alt: "Šokolādes tarte ar aveņēm un kafejnīcas logo uz šokolādes" },
      { title: "Premium deserts", description: "Ekskluzīva šokolādes dekorācija ar logo uz premium desertiem.", alt: "Premium deserts ar BackBerry logo šokolādes dekorāciju" },
      { title: "Kūkas ar logo", description: "Šokolādes plāksnīte ar logo kā elegants kūkas akcents.", alt: "Eleganta kūka ar ziediem un Ristiheina kafejnīcas logo šokolādē" },
      { title: "Svētku kūkas", description: "Logo šokolādes dekorācija svētku un svinību kūkām.", alt: "Svētku kūka ar La Mer logo šokolādes dekorāciju" },
      { title: "Šokolādes dekori", description: "Individuālas formas šokolādes ar logo desertiem un konditorejai.", alt: "Šokolādes deserts ar Faceplay logo dekorāciju" },
    ],
  },
  en: {
    heading: "Chocolate for cakes & pastry",
    subtitle: "Logo chocolate decorations for cakes, cupcakes, eclairs, and other pastry products.",
    items: [
      { title: "Logo cupcakes", description: "Chocolate decorations with logo for cupcakes — ideal for events and hospitality.", alt: "Cupcakes with chocolate logo decoration for King's College anniversary event" },
      { title: "Mini chocolate cupcakes", description: "Small chocolate plaques with logo or name — an elegant accent for each cupcake.", alt: "Cupcake with personalized mini chocolate decoration" },
      { title: "Tarts & pastries", description: "Chocolate logo on tarts and pastries — café and restaurant brand communication.", alt: "Chocolate tart with raspberries and café logo on chocolate" },
      { title: "Premium desserts", description: "Exclusive chocolate decoration with logo on premium desserts.", alt: "Premium dessert with BackBerry logo chocolate decoration" },
      { title: "Cakes with logo", description: "Chocolate plaque with logo as an elegant cake accent.", alt: "Elegant cake with flowers and Ristiheina café logo in chocolate" },
      { title: "Celebration cakes", description: "Logo chocolate decoration for celebration and festive cakes.", alt: "Celebration cake with La Mer logo chocolate decoration" },
      { title: "Chocolate décor", description: "Custom-shaped chocolate with logo for desserts and pastry.", alt: "Chocolate dessert with Faceplay logo decoration" },
    ],
  },
  ru: {
    heading: "Шоколад для тортов и кондитерских",
    subtitle: "Шоколадные декорации с логотипом для тортов, капкейков, эклеров и других кондитерских изделий.",
    items: [
      { title: "Логотип-капкейки", description: "Шоколадные декорации с логотипом для капкейков — идеально для мероприятий и гостеприимства.", alt: "Капкейки с шоколадным логотипом для юбилея King's College" },
      { title: "Мини шоколад для капкейков", description: "Небольшие шоколадные плашки с логотипом — элегантный акцент для каждого капкейка.", alt: "Капкейк с персонализированной мини шоколадной декорацией" },
      { title: "Тарты и пирожные", description: "Шоколадный логотип на тартах — брендинг для кафе и ресторанов.", alt: "Шоколадный тарт с малиной и логотипом кафе на шоколаде" },
      { title: "Премиум десерты", description: "Эксклюзивная шоколадная декорация с логотипом на премиум десертах.", alt: "Премиум десерт с логотипом BackBerry на шоколаде" },
      { title: "Торты с логотипом", description: "Шоколадная плашка с логотипом как элегантный акцент торта.", alt: "Элегантный торт с цветами и логотипом кафе Ristiheina на шоколаде" },
      { title: "Праздничные торты", description: "Шоколадная декорация с логотипом для праздничных тортов.", alt: "Праздничный торт с логотипом La Mer на шоколаде" },
      { title: "Шоколадный декор", description: "Шоколад индивидуальной формы с логотипом для десертов и кондитерских.", alt: "Шоколадный десерт с логотипом Faceplay" },
    ],
  },
  et: {
    heading: "Šokolaad tortidele ja kondiitritoodetle",
    subtitle: "Logo šokolaadi dekoratsioonid tortidele, cupcake'idele, eklääridele ja teistele kondiitritoodetele.",
    items: [
      { title: "Logo cupcake'id", description: "Šokolaadi dekoratsioonid logoga cupcake'idele — ideaalsed üritustele ja külalislahkusele.", alt: "Cupcake'id šokolaadi logo dekoratsiooniga King's College juubeli üritusele" },
      { title: "Mini šokolaadi cupcake'id", description: "Väikesed šokolaadi plaadid logo või nimega — elegantne aktsent igale cupcake'ile.", alt: "Cupcake personaliseeritud mini šokolaadi dekoratsiooniga" },
      { title: "Tardid ja koogid", description: "Šokolaadi logo tartidel ja kookidel — kohvikute ja restoranide brändi kommunikatsioon.", alt: "Šokolaadi tart vaarikate ja kohviku logoga šokolaadil" },
      { title: "Premium desserdid", description: "Eksklusiivne šokolaadi dekoratsioon logoga premium dessertidel.", alt: "Premium dessert BackBerry logo šokolaadi dekoratsiooniga" },
      { title: "Tordid logoga", description: "Šokolaadi plaat logoga kui elegantne tordi aktsent.", alt: "Elegantne tort lilledega ja Ristiheina kohviku logoga šokolaadis" },
      { title: "Pidulikud tordid", description: "Logo šokolaadi dekoratsioon pidulikele ja pidutortidele.", alt: "Pidulik tort La Mer logo šokolaadi dekoratsiooniga" },
      { title: "Šokolaadi dekorid", description: "Individuaalsed kujuga šokolaadid logoga dessertidele ja kondiitritoodetle.", alt: "Šokolaadi dessert Faceplay logo dekoratsiooniga" },
    ],
  },
  lt: {
    heading: "Šokoladas tortams ir konditerijos gaminiams",
    subtitle: "Logotipo šokolado dekoracijos tortams, keksiukams, eklėrams ir kitiems konditerijos gaminiams.",
    items: [
      { title: "Logotipo keksiukai", description: "Šokolado dekoracijos su logotipu keksiukams — idealūs renginiams ir svetingumui.", alt: "Keksiukai su šokolado logotipo dekoracija King's College jubiliejaus renginiui" },
      { title: "Mini šokolado keksiukai", description: "Mažos šokolado plokštelės su logotipu ar vardu — elegantiškas akcentas kiekvienam keksiukui.", alt: "Keksiukas su personalizuota mini šokolado dekoracija" },
      { title: "Tartai ir pyragai", description: "Šokolado logotipas ant tartų ir pyragų — kavinių ir restoranų prekės ženklo komunikacija.", alt: "Šokolado tartas su avietėmis ir kavinės logotipu ant šokolado" },
      { title: "Premium desertai", description: "Eksklusivinė šokolado dekoracija su logotipu ant premium desertų.", alt: "Premium desertas su BackBerry logotipo šokolado dekoracija" },
      { title: "Tortai su logotipu", description: "Šokolado plokštelė su logotipu kaip elegantiškas torto akcentas.", alt: "Elegantiškas tortas su gėlėmis ir Ristiheina kavinės logotipu šokolade" },
      { title: "Šventiniai tortai", description: "Logotipo šokolado dekoracija šventiniams ir švenčių tortams.", alt: "Šventinis tortas su La Mer logotipo šokolado dekoracija" },
      { title: "Šokolado dekorai", description: "Individualios formos šokoladas su logotipu desertams ir konditerijos gaminiams.", alt: "Šokolado desertas su Faceplay logotipo dekoracija" },
    ],  },
  sv: {
    heading: "Choklad för tårtor och konditori",
    subtitle: "Logotypchokladdekorationer för tårtor, cupcakes och konditorivaror.",
    items: [
      { title: "Logotyp-cupcakes", description: "Chokladdekorationer med logotyp för cupcakes.", alt: "Cupcakes med chokladlogotyp" },
      { title: "Mini choklad", description: "Små chokladplattor med logotyp.", alt: "Mini chokladdekoration" },
      { title: "Pajer och bakverk", description: "Chokladlogotyp på pajer.", alt: "Chokladpaj med logotyp" },
      { title: "Premiumdesserter", description: "Exklusiv chokladdekoration på desserter.", alt: "Premium dessert med logotyp" },
      { title: "Tårtor med logotyp", description: "Chokladplatta som tårtaccent.", alt: "Tårta med chokladlogotyp" },
      { title: "Festtårtor", description: "Logotypdekoration för festtårtor.", alt: "Festtårta med logotyp" },
      { title: "Chokladdekor", description: "Specialformad choklad för desserter.", alt: "Chokladdessert med logotyp" },
    ],
  },
  no: {
    heading: "Sjokolade for kaker og konditori",
    subtitle: "Logo sjokoladedekorasjoner for kaker, cupcakes og konditoriprodukter.",
    items: [
      { title: "Logo-cupcakes", description: "Sjokoladedekorasjoner med logo for cupcakes.", alt: "Cupcakes med sjokoladelogo" },
      { title: "Mini sjokolade", description: "Små sjokoladeplater med logo.", alt: "Mini sjokoladedekorasjon" },
      { title: "Terter og bakverk", description: "Sjokoladelogo på terter.", alt: "Sjokoladetert med logo" },
      { title: "Premiumdesserter", description: "Eksklusiv sjokoladedekorasjon på desserter.", alt: "Premium dessert med logo" },
      { title: "Kaker med logo", description: "Sjokoladeplate som kakeaksent.", alt: "Kake med sjokoladelogo" },
      { title: "Festkaker", description: "Logodekorasjon for festkaker.", alt: "Festkake med logo" },
      { title: "Sjokoladedekor", description: "Spesialformet sjokolade for desserter.", alt: "Sjokoladedessert med logo" },
    ],
  },
  fi: {
    heading: "Suklaa kakuille ja konditoriatuotteille",
    subtitle: "Logosuklaakoristeet kakuille, kuppikakuille ja konditoriatuotteille.",
    items: [
      { title: "Logo-kuppikakut", description: "Suklaakoristeet logolla kuppikakuille.", alt: "Kuppikakut suklaalogokoristella" },
      { title: "Mini suklaa", description: "Pienet suklaalevyt logolla.", alt: "Mini suklaakoriste" },
      { title: "Tortut", description: "Suklaalogo tortuissa.", alt: "Suklaatorttu logolla" },
      { title: "Premium-jälkiruoat", description: "Eksklusiivinen suklaakoriste jälkiruoissa.", alt: "Premium jälkiruoka logolla" },
      { title: "Kakut logolla", description: "Suklaalevy kakkukoristella.", alt: "Kakku suklaologolla" },
      { title: "Juhlakakut", description: "Logokoriste juhlakakuille.", alt: "Juhlakakku logolla" },
      { title: "Suklaakoristeet", description: "Erikoismuotoinen suklaa jälkiruoille.", alt: "Suklaajälkiruoka logolla" },
    ],
  },
  da: {
    heading: "Sjokolade for kaker og konditori",
    subtitle: "Logo sjokoladedekorasjoner for kaker, cupcakes og konditoriprodukter.",
    items: [
      { title: "Logo-cupcakes", description: "Sjokoladedekorasjoner med logo for cupcakes.", alt: "Cupcakes med sjokoladelogo" },
      { title: "Mini sjokolade", description: "Små sjokoladeplater med logo.", alt: "Mini sjokoladedekorasjon" },
      { title: "Terter og bakverk", description: "Sjokoladelogo på terter.", alt: "Sjokoladetert med logo" },
      { title: "Premiumdesserter", description: "Eksklusiv sjokoladedekorasjon på desserter.", alt: "Premium dessert med logo" },
      { title: "Kaker med logo", description: "Sjokoladeplate som kakeaksent.", alt: "Kake med sjokoladelogo" },
      { title: "Festkaker", description: "Logodekorasjon for festkaker.", alt: "Festkake med logo" },
      { title: "Sjokoladedekor", description: "Spesialformet sjokolade for desserter.", alt: "Sjokoladedessert med logo" },
    ],
  },
});

export const restaurantChocolateContent: Record<Lang, { heading: string; subtitle: string; benefits: string[]; usageNote: string; coffeeHeading: string; coffeeSubtitle: string; items: { title: string; description: string; alt: string }[] }> = addNewLangs({
  lv: {
    heading: "Restorānu šokolādes",
    subtitle: "Iedomājieties — jūsu restorāna logotips vai šefpavāra paraksts šokolādē uz katra deserta, kafijas tases vai šampanieša glāzes. Mēs to darām. Pēc pasūtījuma, jūsu dizainā, jūsu zīmolā.",
    benefits: [
      "Stiprina zīmola atpazīstamību",
      "Pārsteidz viesus ar pārdomātu detaļu",
      "Mudina dalīties ar fotogrāfijām sociālajos tīklos",
    ],
    usageNote: "Tās var likt uz kūkām, desertiem, saldējuma, pie čeka, pie kafijas vai kokteiļa glāzes.",
    coffeeHeading: "Logo šokolāde pie kafijas",
    coffeeSubtitle: "Mazā detaļa, kas veido lielu iespaidu — personalizēta beļģu šokolāde ar Jūsu logo pie katras kafijas tases viesnīcās, restorānos un birojos.",
    items: [
      { title: "Šokolāde desertiem un kūkām", description: "Logo šokolāde uz premium desertiem — izsmalcināts akcents katram šķīvim.", alt: "Premium deserts ar personalizētu logo šokolādi restorānam" },
      { title: "Logo šokolāde VIP dāvanām", description: "Ekskluzīvas šokolādes ar zīmola logo elegantā iepakojumā viesmīlībai.", alt: "Chopard zīmola šokolādes konfektes elegantā zilā kastītē" },
      { title: "Šokolāde pie čeka", description: "Personalizēta šokolāde pie restorāna rēķina — neaizmirstams pēdējais iespaids.", alt: "Fellini restorāna logo šokolādes pie rēķina" },
      { title: "Šokolāde ar aicinājumu atstāt TripAdvisor atsauksmi", description: "Logo šokolādes dekorācija uz desertiem ar TripAdvisor vērtējuma aicinājumu.", alt: "Restorāna deserts ar TripAdvisor logo šokolādi un aicinājumu atstāt atsauksmi" },
      { title: "Šokolāde šampanieša glāzēm", description: "Logo šokolādes medaljons uz šampanieša vai vīna glāzes.", alt: "Olympic Voodoo Casino logo šokolādes uz šampanieša glāzēm" },
      { title: "Šokolāde kokteiļu glāzēm", description: "Personalizēta šokolāde uz kokteiļa vai kafijas glāzes malas.", alt: "Personalizētas logo šokolādes uz kokteiļu glāzēm" },
      { title: "MasterCard šokolāde pie espresso", description: "Premium beļģu šokolāde ar MasterCard logo, pasniegta pie espresso tasītes.", alt: "MasterCard logo šokolāde pie espresso kafijas tases" },
      { title: "Gmoa Keller šokolāde pie kapučīno", description: "Personalizēta šokolāde ar restorāna logo pie kapučīno — elegants viesmīlības žests.", alt: "Gmoa Keller restorāna šokolāde pie kapučīno tases" },
      { title: "Sirowa šokolāde pie kafijas", description: "Šokolāde ar radošu dizainu un vēstījumu pie kafijas — neaizmirstams mirklis.", alt: "Sirowa personalizēta šokolāde ar vēstījumu pie kafijas tases" },
      { title: "Cabot šokolāde ekskluzīvā iepakojumā", description: "Premium šokolāde ar Cabot logo elegantā dāvanu iepakojumā ar trifeļu kastītēm.", alt: "Cabot zīmola šokolāde ekskluzīvā dāvanu iepakojumā" },
      { title: "Grenardi svētku šokolādes", description: "Dažādu garšu beļģu šokolādes ar zelta un ogu dekoru — ideāli svētku sezonai.", alt: "Grenardi premium šokolādes ar dažādiem dekoriem svētku iepakojumā" },
    ],
  },
  en: {
    heading: "Restaurant chocolates",
    subtitle: "Imagine — your restaurant's logo or chef's signature on chocolate, placed on every dessert, coffee cup, or champagne glass. We make it happen. Custom-made, in your design, in your brand.",
    benefits: [
      "Strengthens brand recognition",
      "Surprises guests with a thoughtful detail",
      "Encourages sharing photos on social media",
    ],
    usageNote: "They can be placed on cakes, desserts, ice cream, with the bill, on coffee or cocktail glasses.",
    coffeeHeading: "Logo chocolate with coffee",
    coffeeSubtitle: "The small detail that makes a big impression — personalized Belgian chocolate with your logo served with every coffee cup in hotels, restaurants, and offices.",
    items: [
      { title: "Chocolate for desserts & cakes", description: "Logo chocolate on premium desserts — a refined accent for every plate.", alt: "Premium dessert with personalized logo chocolate for restaurants" },
      { title: "Logo chocolate for VIP gifts", description: "Exclusive branded chocolates in elegant packaging for hospitality.", alt: "Chopard branded chocolate pralines in elegant blue box" },
      { title: "Chocolate with the bill", description: "Personalized chocolate with the restaurant bill — an unforgettable last impression.", alt: "Fellini restaurant logo chocolates with the bill" },
      { title: "Chocolate with TripAdvisor review invitation", description: "Logo chocolate decoration on desserts inviting guests to leave a TripAdvisor review.", alt: "Restaurant dessert with TripAdvisor logo chocolate and review invitation" },
      { title: "Chocolate for champagne glasses", description: "Logo chocolate medallion on champagne or wine glasses.", alt: "Olympic Voodoo Casino logo chocolates on champagne glasses" },
      { title: "Chocolate for cocktail glasses", description: "Personalized chocolate on the rim of cocktail or coffee glasses.", alt: "Personalized logo chocolates on cocktail glasses" },
      { title: "MasterCard chocolate with espresso", description: "Premium Belgian chocolate with MasterCard logo, served with an espresso cup.", alt: "MasterCard logo chocolate with espresso coffee cup" },
      { title: "Gmoa Keller chocolate with cappuccino", description: "Personalized chocolate with restaurant logo alongside cappuccino — an elegant hospitality gesture.", alt: "Gmoa Keller restaurant chocolate with cappuccino cup" },
      { title: "Sirowa chocolate with coffee", description: "Chocolate with creative design and message served with coffee — an unforgettable moment.", alt: "Sirowa personalized chocolate with message alongside coffee cup" },
      { title: "Cabot chocolate in exclusive packaging", description: "Premium chocolate with Cabot logo in elegant gift packaging with truffle boxes.", alt: "Cabot branded chocolate in exclusive gift packaging" },
      { title: "Grenardi festive chocolates", description: "Multi-flavored Belgian chocolates with gold and berry décor — ideal for the holiday season.", alt: "Grenardi premium chocolates with various decorations in festive packaging" },
    ],
  },
  ru: {
    heading: "Шоколад для ресторанов",
    subtitle: "Представьте — логотип вашего ресторана или подпись шеф-повара на шоколаде, на каждом десерте, чашке кофе или бокале шампанского. Мы это делаем. На заказ, в вашем дизайне, в вашем бренде.",
    benefits: [
      "Укрепляет узнаваемость бренда",
      "Удивляет гостей продуманной деталью",
      "Мотивирует делиться фото в социальных сетях",
    ],
    usageNote: "Их можно размещать на тортах, десертах, мороженом, у счёта, на кофейных или коктейльных бокалах.",
    coffeeHeading: "Шоколад с логотипом к кофе",
    coffeeSubtitle: "Маленькая деталь, которая создаёт большое впечатление — персонализированный бельгийский шоколад с вашим логотипом к каждой чашке кофе в отелях, ресторанах и офисах.",
    items: [
      { title: "Шоколад для десертов и тортов", description: "Логотип на шоколаде для премиум десертов — изысканный акцент для каждой тарелки.", alt: "Премиум десерт с персонализированным логотипом на шоколаде" },
      { title: "Логотип-шоколад для VIP подарков", description: "Эксклюзивные брендированные шоколадки в элегантной упаковке.", alt: "Шоколадные конфеты Chopard в элегантной синей коробке" },
      { title: "Шоколад к счёту", description: "Персонализированный шоколад к счёту ресторана — незабываемое последнее впечатление.", alt: "Шоколад с логотипом ресторана Fellini к счёту" },
      { title: "Шоколад с приглашением оставить отзыв на TripAdvisor", description: "Декорация десертов шоколадом с логотипом и приглашением оставить отзыв на TripAdvisor.", alt: "Десерт ресторана с логотипом TripAdvisor и приглашением оставить отзыв" },
      { title: "Шоколад для бокалов шампанского", description: "Шоколадный медальон с логотипом на бокале шампанского или вина.", alt: "Шоколад с логотипом Olympic Voodoo Casino на бокалах шампанского" },
      { title: "Шоколад для коктейльных бокалов", description: "Персонализированный шоколад на краю коктейльного или кофейного бокала.", alt: "Персонализированные шоколадки с логотипом на коктейльных бокалах" },
      { title: "MasterCard шоколад к эспрессо", description: "Премиум бельгийский шоколад с логотипом MasterCard, поданный к чашке эспрессо.", alt: "Шоколад с логотипом MasterCard к чашке эспрессо" },
      { title: "Gmoa Keller шоколад к капучино", description: "Персонализированный шоколад с логотипом ресторана к капучино — элегантный жест гостеприимства.", alt: "Шоколад ресторана Gmoa Keller к чашке капучино" },
      { title: "Sirowa шоколад к кофе", description: "Шоколад с творческим дизайном и посланием к кофе — незабываемый момент.", alt: "Персонализированный шоколад Sirowa с посланием к чашке кофе" },
      { title: "Cabot шоколад в эксклюзивной упаковке", description: "Премиум шоколад с логотипом Cabot в элегантной подарочной упаковке с трюфелями.", alt: "Шоколад Cabot в эксклюзивной подарочной упаковке" },
      { title: "Grenardi праздничный шоколад", description: "Бельгийский шоколад разных вкусов с золотым и ягодным декором — идеально для праздничного сезона.", alt: "Премиум шоколад Grenardi с разными декорами в праздничной упаковке" },
    ],
  },
  et: {
    heading: "Restoranišokolaadid",
    subtitle: "Kujutage ette — teie restorani logo või peakoka allkiri šokolaadil, igal desserdil, kohvitassil või šampanjaklaasil. Me teeme seda. Tellimusel, teie disainis, teie brändi all.",
    benefits: [
      "Tugevdab brändi tuntust",
      "Üllatab külalisi läbimõeldud detailiga",
      "Innustab jagama fotosid sotsiaalmeedias",
    ],
    usageNote: "Neid saab asetada kookidele, dessertidele, jäätisele, arve juurde, kohvi- või kokteiliklaasidele.",
    coffeeHeading: "Logo šokolaad kohvi kõrvale",
    coffeeSubtitle: "Väike detail, mis jätab suure mulje — personaliseeritud Belgia šokolaad teie logoga iga kohvitassi kõrvale hotellides, restoranides ja kontorites.",
    items: [
      { title: "Šokolaad dessertidele ja kookidele", description: "Logo šokolaad premium dessertidel — rafineeritud aktsent igale taldrikule.", alt: "Premium dessert personaliseeritud logo šokolaadiga restoranile" },
      { title: "Logo šokolaad VIP kingitusteks", description: "Eksklusiivne bränditud šokolaad elegantsest pakendis külalislahkuseks.", alt: "Chopard bränditud šokolaadipralineed elegantsest sinises karbis" },
      { title: "Šokolaad arve juures", description: "Personaliseeritud šokolaad restoraniarve juures — unustamatu viimane mulje.", alt: "Fellini restorani logo šokolaadid arve juures" },
      { title: "Šokolaad TripAdvisori arvustuse kutsega", description: "Logo šokolaadi dekoratsioon dessertidel TripAdvisori arvustuse kutsega.", alt: "Restorani dessert TripAdvisori logo šokolaadiga ja arvustuse kutsega" },
      { title: "Šokolaad šampanjaklaasidele", description: "Logo šokolaadi medaljon šampanja- või veiniklaasil.", alt: "Olympic Voodoo Casino logo šokolaadid šampanjaklaasidel" },
      { title: "Šokolaad kokteiliklaasidele", description: "Personaliseeritud šokolaad kokteili- või kohviklaasi serval.", alt: "Personaliseeritud logo šokolaadid kokteiliklaasidel" },
      { title: "MasterCard šokolaad espresso kõrvale", description: "Premium Belgia šokolaad MasterCardi logoga, serveeritud espressotassi kõrvale.", alt: "MasterCardi logo šokolaad espresso kohvitassi kõrvale" },
      { title: "Gmoa Keller šokolaad cappuccino kõrvale", description: "Personaliseeritud šokolaad restorani logoga cappuccino kõrvale — elegantne külalislahkuse žest.", alt: "Gmoa Kelleri restorani šokolaad cappuccino tassi kõrvale" },
      { title: "Sirowa šokolaad kohvi kõrvale", description: "Šokolaad loomingulise disaini ja sõnumiga kohvi kõrvale — unustamatu hetk.", alt: "Sirowa personaliseeritud šokolaad sõnumiga kohvitassi kõrvale" },
      { title: "Cabot šokolaad eksklusiivses pakendis", description: "Premium šokolaad Caboti logoga elegantses kingituspakendis trühvlikarpidega.", alt: "Caboti brändi šokolaad eksklusiivses kingituspakendis" },
      { title: "Grenardi pidulikud šokolaadid", description: "Erinevate maitsetega Belgia šokolaadid kulla ja marjadekoriga — ideaalne pühade hooajaks.", alt: "Grenardi premium šokolaadid erinevate dekoratsioonidega pidulikul pakendis" },
    ],
  },
  lt: {
    heading: "Restoranų šokoladai",
    subtitle: "Įsivaizduokite — jūsų restorano logotipas arba šefo parašas ant šokolado, ant kiekvieno deserto, kavos puodelio ar šampano taurės. Mes tai darome. Pagal užsakymą, jūsų dizaine, jūsų prekės ženkle.",
    benefits: [
      "Stiprina prekės ženklo atpažįstamumą",
      "Nustebina svečius apgalvota detale",
      "Skatina dalintis nuotraukomis socialiniuose tinkluose",
    ],
    usageNote: "Juos galima dėti ant tortų, desertų, ledų, prie sąskaitos, ant kavos ar kokteilių taurių.",
    coffeeHeading: "Logo šokoladas prie kavos",
    coffeeSubtitle: "Maža detalė, kuri daro didelį įspūdį — personalizuotas belgiškas šokoladas su jūsų logotipu prie kiekvieno kavos puodelio viešbučiuose, restoranuose ir biuruose.",
    items: [
      { title: "Šokoladas desertams ir tortams", description: "Logotipo šokoladas ant premium desertų — rafinuotas akcentas kiekvienai lėkštei.", alt: "Premium desertas su personalizuotu logotipo šokoladu restoranui" },
      { title: "Logotipo šokoladas VIP dovanoms", description: "Eksklusiviniai firminio šokolado saldainiai elegantiskoje pakuotėje.", alt: "Chopard firminio šokolado pralinė elegantiskoje mėlynoje dėžutėje" },
      { title: "Šokoladas prie sąskaitos", description: "Personalizuotas šokoladas prie restorano sąskaitos — nepamirštamas paskutinis įspūdis.", alt: "Fellini restorano logotipo šokoladai prie sąskaitos" },
      { title: "Šokoladas su kvietimu palikti TripAdvisor atsiliepimą", description: "Logotipo šokolado dekoracija ant desertų su kvietimu palikti TripAdvisor atsiliepimą.", alt: "Restorano desertas su TripAdvisor logotipo šokoladu ir kvietimu palikti atsiliepimą" },
      { title: "Šokoladas šampano taurėms", description: "Logotipo šokolado medalionas ant šampano ar vyno taurės.", alt: "Olympic Voodoo Casino logotipo šokoladai ant šampano taurių" },
      { title: "Šokoladas kokteilių taurėms", description: "Personalizuotas šokoladas ant kokteilių ar kavos taurės krašto.", alt: "Personalizuoti logotipo šokoladai ant kokteilių taurių" },
      { title: "MasterCard šokoladas prie espreso", description: "Premium belgiškas šokoladas su MasterCard logotipu, patiekiamas prie espreso puodelio.", alt: "MasterCard logotipo šokoladas prie espreso kavos puodelio" },
      { title: "Gmoa Keller šokoladas prie kapučino", description: "Personalizuotas šokoladas su restorano logotipu prie kapučino — elegantiškas svetingumo gestas.", alt: "Gmoa Keller restorano šokoladas prie kapučino puodelio" },
      { title: "Sirowa šokoladas prie kavos", description: "Šokoladas su kūrybišku dizainu ir žinute prie kavos — nepamirštamas momentas.", alt: "Sirowa personalizuotas šokoladas su žinute prie kavos puodelio" },
      { title: "Cabot šokoladas eksklusivioje pakuotėje", description: "Premium šokoladas su Cabot logotipu elegantiskoje dovanų pakuotėje su triufelių dėžutėmis.", alt: "Cabot firminis šokoladas eksklusivioje dovanų pakuotėje" },
      { title: "Grenardi šventiniai šokoladai", description: "Įvairių skonių belgiški šokoladai su aukso ir uogų dekoru — idealūs šventiniam sezonui.", alt: "Grenardi premium šokoladai su įvairiais dekorais šventinėje pakuotėje" },
    ],
  },
  sv: {
    heading: "Restaurangchoklad",
    subtitle: "Föreställ dig — din restaurangs logotyp eller kockens signatur i choklad på varje dessert, kaffekopp eller champagneglas. Vi gör det. Skräddarsytt, i din design, i ditt varumärke.",
    benefits: ["Stärker varumärkeskännedomen", "Överraskar gäster med en genomtänkt detalj", "Uppmuntrar till att dela foton på sociala medier"],
    usageNote: "De kan placeras på tårtor, desserter, glass, med notan, på kaffe- eller cocktailglas.",
    coffeeHeading: "Logotypchoklad till kaffet",
    coffeeSubtitle: "Den lilla detaljen som gör stort intryck — personlig belgisk choklad med din logotyp till varje kaffekopp på hotell, restauranger och kontor.",
    items: [
      { title: "Choklad för desserter och tårtor", description: "Logotypchoklad på premiumdesserter — en raffinerad accent för varje tallrik.", alt: "Premiumdessert med personlig logotypchoklad för restauranger" },
      { title: "Logotypchoklad för VIP-presenter", description: "Exklusiva varumärkeschoklader i elegant förpackning.", alt: "Chopard varumärkeschokladpraliner i elegant blå låda" },
      { title: "Choklad med notan", description: "Personlig choklad med restaurangnotan — ett oförglömligt sista intryck.", alt: "Fellini restaurang logotypchoklad med notan" },
      { title: "Choklad med TripAdvisor-inbjudan", description: "Logotypchokladdekoration på desserter med inbjudan att lämna TripAdvisor-recension.", alt: "Restaurangdessert med TripAdvisor logotypchoklad" },
      { title: "Choklad för champagneglas", description: "Logotypchokladmedalj på champagne- eller vinglas.", alt: "Olympic Voodoo Casino logotypchoklad på champagneglas" },
      { title: "Choklad för cocktailglas", description: "Personlig choklad på cocktail- eller kaffeglasets kant.", alt: "Personliga logotypchoklader på cocktailglas" },
      { title: "MasterCard choklad till espresso", description: "Premium belgisk choklad med MasterCard-logotyp, serverad till espressokopp.", alt: "MasterCard logotypchoklad till espressokopp" },
      { title: "Gmoa Keller choklad till cappuccino", description: "Personlig choklad med restaurangens logotyp till cappuccino — en elegant gästfrihetsgest.", alt: "Gmoa Keller restaurangchoklad till cappuccinokopp" },
      { title: "Sirowa choklad till kaffe", description: "Choklad med kreativ design och budskap till kaffet — ett oförglömligt ögonblick.", alt: "Sirowa personlig choklad med budskap till kaffekopp" },
      { title: "Cabot choklad i exklusiv förpackning", description: "Premiumchoklad med Cabot-logotyp i elegant presentförpackning med tryffelaskar.", alt: "Cabot varumärkeschoklad i exklusiv presentförpackning" },
      { title: "Grenardi festchoklad", description: "Belgisk choklad i flera smaker med guld- och bärdekor — perfekt för högtidssäsongen.", alt: "Grenardi premiumchoklad med olika dekorationer i festlig förpackning" },
    ],
  },
  no: {
    heading: "Restaurantsjokolade",
    subtitle: "Forestill deg — din restaurants logo eller kokkens signatur i sjokolade på hver dessert, kaffekopp eller champagneglass. Vi gjør det. Skreddersydd, i din design, i din merkevare.",
    benefits: ["Styrker merkevarebevissthet", "Overrasker gjester med en gjennomtenkt detalj", "Oppmuntrer til å dele bilder på sosiale medier"],
    usageNote: "De kan plasseres på kaker, desserter, iskrem, ved regningen, på kaffe- eller cocktailglass.",
    coffeeHeading: "Logo sjokolade til kaffen",
    coffeeSubtitle: "Den lille detaljen som gjør stort inntrykk — personlig belgisk sjokolade med din logo til hver kaffekopp på hoteller, restauranter og kontorer.",
    items: [
      { title: "Sjokolade for desserter og kaker", description: "Logo sjokolade på premiumdesserter — en raffinert aksent for hver tallerken.", alt: "Premiumdessert med personlig logo sjokolade for restauranter" },
      { title: "Logo sjokolade for VIP-gaver", description: "Eksklusive merkevare-sjokolader i elegant emballasje.", alt: "Chopard merkevare sjokoladepraliner i elegant blå eske" },
      { title: "Sjokolade med regningen", description: "Personlig sjokolade med restaurantregningen — et uforglemmelig siste inntrykk.", alt: "Fellini restaurant logo sjokolade med regningen" },
      { title: "Sjokolade med TripAdvisor-invitasjon", description: "Logo sjokoladedekorasjon på desserter med invitasjon til å legge igjen TripAdvisor-anmeldelse.", alt: "Restaurantdessert med TripAdvisor logo sjokolade" },
      { title: "Sjokolade for champagneglass", description: "Logo sjokolademedaljong på champagne- eller vinglass.", alt: "Olympic Voodoo Casino logo sjokolade på champagneglass" },
      { title: "Sjokolade for cocktailglass", description: "Personlig sjokolade på cocktail- eller kaffeglasskanten.", alt: "Personlige logo sjokolader på cocktailglass" },
      { title: "MasterCard sjokolade til espresso", description: "Premium belgisk sjokolade med MasterCard-logo, servert til espressokopp.", alt: "MasterCard logo sjokolade til espressokopp" },
      { title: "Gmoa Keller sjokolade til cappuccino", description: "Personlig sjokolade med restaurantens logo til cappuccino — en elegant gjestfrihetsgest.", alt: "Gmoa Keller restaurantsjokolade til cappuccinokopp" },
      { title: "Sirowa sjokolade til kaffe", description: "Sjokolade med kreativt design og budskap til kaffen — et uforglemmelig øyeblikk.", alt: "Sirowa personlig sjokolade med budskap til kaffekopp" },
      { title: "Cabot sjokolade i eksklusiv emballasje", description: "Premium sjokolade med Cabot-logo i elegant gaveemballasje med trøffelessker.", alt: "Cabot merkevare sjokolade i eksklusiv gaveemballasje" },
      { title: "Grenardi festsjokolade", description: "Belgisk sjokolade i flere smaker med gull- og bærdekor — perfekt for høytidssesongen.", alt: "Grenardi premium sjokolade med ulike dekorasjoner i festlig emballasje" },
    ],
  },
  fi: {
    heading: "Ravintolasuklaat",
    subtitle: "Kuvittele — ravintolasi logo tai kokin allekirjoitus suklaassa jokaisella jälkiruoalla, kahvikupilla tai samppanjalasilla. Me teemme sen. Tilauksesta, sinun suunnittelullasi, sinun brändilläsi.",
    benefits: ["Vahvistaa brändin tunnettuutta", "Yllättää vieraat harkitulla yksityiskohdalla", "Kannustaa jakamaan kuvia sosiaalisessa mediassa"],
    usageNote: "Ne voidaan asettaa kakuille, jälkiruoille, jäätelöön, laskun kanssa, kahvi- tai cocktaillasille.",
    coffeeHeading: "Logosuklaa kahvin kanssa",
    coffeeSubtitle: "Pieni yksityiskohta, joka tekee suuren vaikutuksen — personoitu belgialainen suklaa logollasi jokaisen kahvikupin kanssa hotelleissa, ravintoloissa ja toimistoissa.",
    items: [
      { title: "Suklaa jälkiruoille ja kakuille", description: "Logosuklaa premium-jälkiruoilla — hienostunut yksityiskohta jokaiselle lautaselle.", alt: "Premium-jälkiruoka personoidulla logosuklaalla ravintolalle" },
      { title: "Logosuklaa VIP-lahjoille", description: "Eksklusiiviset brändisuklaat elegantissa pakkauksessa.", alt: "Chopard brändisuklapraliinit elegantissa sinisessä laatikossa" },
      { title: "Suklaa laskun kanssa", description: "Personoitu suklaa ravintolalaskun kanssa — unohtumaton viimeinen vaikutelma.", alt: "Fellini ravintolan logosuklaat laskun kanssa" },
      { title: "Suklaa TripAdvisor-kutsulla", description: "Logosuklaakoriste jälkiruoissa TripAdvisor-arvostelukutsulla.", alt: "Ravintolan jälkiruoka TripAdvisor-logosuklaalla" },
      { title: "Suklaa samppanjalaseille", description: "Logosuklaamedaljonki samppanja- tai viinilasilla.", alt: "Olympic Voodoo Casino logosuklaat samppanjalaseilla" },
      { title: "Suklaa cocktaillaseille", description: "Personoitu suklaa cocktail- tai kahvilasin reunalla.", alt: "Personoidut logosuklaat cocktaillaseilla" },
      { title: "MasterCard suklaa espresson kanssa", description: "Premium belgialainen suklaa MasterCard-logolla, tarjoiltu espressokupin kanssa.", alt: "MasterCard-logosuklaa espressokahvikupin kanssa" },
      { title: "Gmoa Keller suklaa cappuccinon kanssa", description: "Personoitu suklaa ravintolan logolla cappuccinon kanssa — tyylikäs vieraanvaraisuusele.", alt: "Gmoa Keller ravintolan suklaa cappuccinokupin kanssa" },
      { title: "Sirowa suklaa kahvin kanssa", description: "Suklaa luovalla suunnittelulla ja viestillä kahvin kanssa — unohtumaton hetki.", alt: "Sirowa personoitu suklaa viestillä kahvikupin kanssa" },
      { title: "Cabot suklaa eksklusiivisessa pakkauksessa", description: "Premium suklaa Cabot-logolla elegantissa lahjapakkauksessa tryffelihatuilla.", alt: "Cabot brändisuklaa eksklusiivisessa lahjapakkauksessa" },
      { title: "Grenardi juhlasuklaita", description: "Monen makuisia belgialaisia suklaita kulta- ja marjakoristeilla — täydellinen juhlakautta varten.", alt: "Grenardi premium suklaat erilaisilla koristeilla juhlallisissa pakkaukissa" },
    ],
  },
  da: {
    heading: "Restaurantsjokolade",
    subtitle: "Forestill deg — din restaurants logo eller kokkens signatur i sjokolade på hver dessert, kaffekopp eller champagneglass. Vi gjør det. Skreddersydd, i din design, i din merkevare.",
    benefits: ["Styrker merkevarebevissthet", "Overrasker gjester med en gjennomtenkt detalj", "Oppmuntrer til å dele bilder på sosiale medier"],
    usageNote: "De kan plasseres på kaker, desserter, iskrem, ved regningen, på kaffe- eller cocktailglass.",
    coffeeHeading: "Logo sjokolade til kaffen",
    coffeeSubtitle: "Den lille detaljen som gjør stort inntrykk — personlig belgisk sjokolade med din logo til hver kaffekopp på hoteller, restauranter og kontorer.",
    items: [
      { title: "Sjokolade for desserter og kaker", description: "Logo sjokolade på premiumdesserter — en raffinert aksent for hver tallerken.", alt: "Premiumdessert med personlig logo sjokolade for restauranter" },
      { title: "Logo sjokolade for VIP-gaver", description: "Eksklusive merkevare-sjokolader i elegant emballasje.", alt: "Chopard merkevare sjokoladepraliner i elegant blå eske" },
      { title: "Sjokolade med regningen", description: "Personlig sjokolade med restaurantregningen — et uforglemmelig siste inntrykk.", alt: "Fellini restaurant logo sjokolade med regningen" },
      { title: "Sjokolade med TripAdvisor-invitasjon", description: "Logo sjokoladedekorasjon på desserter med invitasjon til å legge igjen TripAdvisor-anmeldelse.", alt: "Restaurantdessert med TripAdvisor logo sjokolade" },
      { title: "Sjokolade for champagneglass", description: "Logo sjokolademedaljong på champagne- eller vinglass.", alt: "Olympic Voodoo Casino logo sjokolade på champagneglass" },
      { title: "Sjokolade for cocktailglass", description: "Personlig sjokolade på cocktail- eller kaffeglasskanten.", alt: "Personlige logo sjokolader på cocktailglass" },
      { title: "MasterCard sjokolade til espresso", description: "Premium belgisk sjokolade med MasterCard-logo, servert til espressokopp.", alt: "MasterCard logo sjokolade til espressokopp" },
      { title: "Gmoa Keller sjokolade til cappuccino", description: "Personlig sjokolade med restaurantens logo til cappuccino — en elegant gjestfrihetsgest.", alt: "Gmoa Keller restaurantsjokolade til cappuccinokopp" },
      { title: "Sirowa sjokolade til kaffe", description: "Sjokolade med kreativt design og budskap til kaffen — et uforglemmelig øyeblikk.", alt: "Sirowa personlig sjokolade med budskap til kaffekopp" },
      { title: "Cabot sjokolade i eksklusiv emballasje", description: "Premium sjokolade med Cabot-logo i elegant gaveemballasje med trøffelessker.", alt: "Cabot merkevare sjokolade i eksklusiv gaveemballasje" },
      { title: "Grenardi festsjokolade", description: "Belgisk sjokolade i flere smaker med gull- og bærdekor — perfekt for høytidssesongen.", alt: "Grenardi premium sjokolade med ulike dekorasjoner i festlig emballasje" },
    ],
  },
});

// ── Apply NL / PL / CS native translations ──
quickFacts.nl = nl.nlQuickFacts;
quickFacts.pl = pl.plQuickFacts;
quickFacts.cs = cs.csQuickFacts;

clientExamples.nl = nl.nlClientExamples;
clientExamples.pl = pl.plClientExamples;
clientExamples.cs = cs.csClientExamples;

howToOrder.nl = nl.nlHowToOrder;
howToOrder.pl = pl.plHowToOrder;
howToOrder.cs = cs.csHowToOrder;

trust.nl = nl.nlTrust;
trust.pl = pl.plTrust;
trust.cs = cs.csTrust;

products.nl = nl.nlProducts;
products.pl = pl.plProducts;
products.cs = cs.csProducts;

faqContent.nl = nl.nlFaqContent;
faqContent.pl = pl.plFaqContent;
faqContent.cs = cs.csFaqContent;

ideasContent.nl = nl.nlIdeasContent;
ideasContent.pl = pl.plIdeasContent;
ideasContent.cs = cs.csIdeasContent;

useCasesContent.nl = nl.nlUseCasesContent;
useCasesContent.pl = pl.plUseCasesContent;
useCasesContent.cs = cs.csUseCasesContent;

ctaContent.nl = nl.nlCtaContent;
ctaContent.pl = pl.plCtaContent;
ctaContent.cs = cs.csCtaContent;

seoContent.nl = nl.nlSeoContent;
seoContent.pl = pl.plSeoContent;
seoContent.cs = cs.csSeoContent;

heroContent.nl = nl.nlHeroContent;
heroContent.pl = pl.plHeroContent;
heroContent.cs = cs.csHeroContent;

bookBoxContent.nl = nl.nlBookBoxContent;
bookBoxContent.pl = pl.plBookBoxContent;
bookBoxContent.cs = cs.csBookBoxContent;

cakeChocolateContent.nl = nl.nlDailyChocolateContent;
cakeChocolateContent.pl = pl.plDailyChocolateContent;
cakeChocolateContent.cs = cs.csDailyChocolateContent;

restaurantChocolateContent.nl = nl.nlRestaurantChocolateContent;
restaurantChocolateContent.pl = pl.plRestaurantChocolateContent;
restaurantChocolateContent.cs = cs.csRestaurantChocolateContent;

// ── VIP Gift Section ──
export const vipGiftContent: Record<Lang, {
  badge: string;
  heading: string;
  subtitle: string;
  items: { title: string; description: string; alt: string }[];
  standardHeading: string;
  standardBrand: string;
  standardFlavors: string[];
  specialHeading: string;
  specialBrand: string;
  specialFlavors: string[];
  ctaButton: string;
}> = withNordics({
  lv: {
    badge: "VIP Dāvanas",
    heading: "Ekskluzīvas VIP dāvanas",
    subtitle: "Īpašas organiskā stikla kastes ar iegravētu vai izgrieztu logo un apdrukātu šokolādi jūsu korporatīvajā stilā — izcila dāvana VIP klientiem un partneriem.",
    items: [
      { title: "Šokolādes pakavs Pullman viesnīcai", description: "Tumšās šokolādes pakavs ar logo organiskā stikla kastē — ekskluzīva Ziemassvētku dāvana viesnīcas viesiem.", alt: "Pullman viesnīcas šokolādes pakavs organiskā stikla kastē ar Ziemassvētku dekoru" },
      { title: "Šokolādes pakavs — tuvplāns", description: "Detalizēts tumšās šokolādes pakavs ar Pullman logo un parakstu — roku darbs.", alt: "Tuvplāns — šokolādes pakavs ar Pullman logo organiskā stikla kastē" },
      { title: "Nošu apdruka uz šokolādes", description: "Baltā šokolāde ar apdrukātām notīm organiskā stikla kastē — unikāla dāvana mūziķiem un pasākumiem.", alt: "Baltā šokolāde ar apdrukātām nošām organiskā stikla kastē pie klavierēm" },
      { title: "Nošu šokolāde — tuvplāns", description: "Raimonda Paula 'Baltā Saule' nošu apdruka uz baltās šokolādes — individuāls dizains.", alt: "Tuvplāns — nošu apdruka uz baltās šokolādes organiskā stikla kastē" },
      { title: "Zemenes šokolādē ar dekoru", description: "Svaigas zemenes šokolādē ar sirsniņām un avenēm organiskā stikla kastē ar gravētu uzrakstu.", alt: "Zemenes šokolādē ar sirsniņām organiskā stikla kastē ar gravētu 'Love is like fire'" },
      { title: "Organiskā stikla kaste ar logo", description: "Eleganta caurspīdīga kaste ar iegravētu vai izgrieztu uzņēmuma logo, piepildīta ar premium šokolādi.", alt: "VIP dāvana — organiskā stikla kaste ar iegravētu logo un Beļģu šokolādi" },
      { title: "Kaste ar zelta akcentiem", description: "Ekskluzīva prezentācijas kaste ar logo un zelta iesaiņojuma šokolādēm — ideāla korporatīvajām dāvanām.", alt: "Organiskā stikla dāvanu kaste ar logo un zelta šokolādēm" },
      { title: "Īpašo garšu kolekcija", description: "Beļģu šokolāde ar apelsīnu, zemeņu, kapučino, karameļu, medus un laima garšām — katrai gaumei.", alt: "Premium Beļģu šokolādes kolekcija ar īpašām garšām" },
    ],
    standardHeading: "Standarta Beļģu šokolāde",
    standardBrand: "Belcolade — premium Beļģu šokolāde",
    standardFlavors: ["Piena šokolāde", "Baltā šokolāde", "Tumšā šokolāde"],
    specialHeading: "Īpašo garšu šokolāde",
    specialBrand: "Callebaut — pasaules klases Beļģu šokolāde",
    specialFlavors: ["Apelsīnu šokolāde", "Zemeņu šokolāde", "Kapučino šokolāde", "Karameļu šokolāde", "Medus šokolāde", "Laima šokolāde"],
    ctaButton: "Pieprasīt VIP piedāvājumu",
  },
  en: {
    badge: "VIP Gifts",
    heading: "Exclusive VIP Gifts",
    subtitle: "Custom acrylic boxes with engraved or laser-cut logo and printed chocolate in your corporate style — the ultimate gift for VIP clients and partners.",
    items: [
      { title: "Chocolate horseshoe for Pullman hotel", description: "Dark chocolate horseshoe with logo in acrylic box — exclusive Christmas gift for hotel guests.", alt: "Pullman hotel chocolate horseshoe in acrylic box with Christmas decor" },
      { title: "Chocolate horseshoe — close-up", description: "Detailed dark chocolate horseshoe with Pullman logo and signature — handcrafted.", alt: "Close-up — chocolate horseshoe with Pullman logo in acrylic box" },
      { title: "Sheet music printed on chocolate", description: "White chocolate with printed musical notes in acrylic box — unique gift for musicians and events.", alt: "White chocolate with printed sheet music in acrylic box by piano" },
      { title: "Music chocolate — close-up", description: "Raimonds Pauls 'Baltā Saule' sheet music printed on white chocolate — custom design.", alt: "Close-up — sheet music print on white chocolate in acrylic box" },
      { title: "Chocolate-dipped strawberries", description: "Fresh strawberries in chocolate with hearts and berries in acrylic box with engraved text.", alt: "Chocolate-dipped strawberries with hearts in acrylic box with engraved 'Love is like fire'" },
      { title: "Acrylic box with logo", description: "Elegant transparent box with engraved or cut-out company logo, filled with premium chocolate.", alt: "VIP gift — acrylic box with engraved logo and Belgian chocolate" },
      { title: "Box with gold accents", description: "Exclusive presentation box with logo and gold-wrapped chocolates — perfect for corporate gifts.", alt: "Acrylic gift box with logo and gold chocolates" },
      { title: "Special flavors collection", description: "Belgian chocolate in orange, strawberry, cappuccino, caramel, honey and lime flavors — for every taste.", alt: "Premium Belgian chocolate collection with special flavors" },
    ],
    standardHeading: "Standard Belgian chocolate",
    standardBrand: "Belcolade — premium Belgian chocolate",
    standardFlavors: ["Milk chocolate", "White chocolate", "Dark chocolate"],
    specialHeading: "Special flavor chocolate",
    specialBrand: "Callebaut — world-class Belgian chocolate",
    specialFlavors: ["Orange chocolate", "Strawberry chocolate", "Cappuccino chocolate", "Caramel chocolate", "Honey chocolate", "Lime chocolate"],
    ctaButton: "Request VIP offer",
  },
  ru: {
    badge: "VIP Подарки",
    heading: "Эксклюзивные VIP подарки",
    subtitle: "Особые коробки из оргстекла с гравировкой или вырезанным логотипом и печатным шоколадом в вашем корпоративном стиле — идеальный подарок для VIP-клиентов и партнёров.",
    items: [
      { title: "Шоколадная подкова для Pullman", description: "Подкова из тёмного шоколада с логотипом в акриловой коробке — эксклюзивный рождественский подарок.", alt: "Шоколадная подкова Pullman в акриловой коробке" },
      { title: "Подкова — крупный план", description: "Детализированная подкова из тёмного шоколада с логотипом Pullman — ручная работа.", alt: "Крупный план шоколадной подковы с логотипом Pullman" },
      { title: "Ноты на шоколаде", description: "Белый шоколад с напечатанными нотами в акриловой коробке — уникальный подарок.", alt: "Белый шоколад с нотами в акриловой коробке у пианино" },
      { title: "Ноты — крупный план", description: "Печать нот на белом шоколаде — индивидуальный дизайн.", alt: "Крупный план нот на белом шоколаде" },
      { title: "Клубника в шоколаде", description: "Свежая клубника в шоколаде с сердечками в акриловой коробке с гравировкой.", alt: "Клубника в шоколаде с сердечками в акриловой коробке" },
      { title: "Коробка из оргстекла с логотипом", description: "Элегантная прозрачная коробка с гравировкой или вырезанным логотипом компании, наполненная премиум шоколадом.", alt: "VIP подарок — коробка из оргстекла с логотипом и бельгийским шоколадом" },
      { title: "Коробка с золотыми акцентами", description: "Эксклюзивная презентационная коробка с логотипом и шоколадом в золотой упаковке.", alt: "Подарочная коробка из оргстекла с логотипом и золотыми шоколадками" },
      { title: "Коллекция особых вкусов", description: "Бельгийский шоколад с апельсиновым, клубничным, капучино, карамельным, медовым и лаймовым вкусами.", alt: "Премиум коллекция бельгийского шоколада с особыми вкусами" },
    ],
    standardHeading: "Стандартный бельгийский шоколад",
    standardBrand: "Belcolade — премиум бельгийский шоколад",
    standardFlavors: ["Молочный шоколад", "Белый шоколад", "Тёмный шоколад"],
    specialHeading: "Шоколад особых вкусов",
    specialBrand: "Callebaut — бельгийский шоколад мирового класса",
    specialFlavors: ["Апельсиновый шоколад", "Клубничный шоколад", "Капучино шоколад", "Карамельный шоколад", "Медовый шоколад", "Лаймовый шоколад"],
    ctaButton: "Запросить VIP предложение",
  },
  et: {
    badge: "VIP Kingitused",
    heading: "Eksklusiivsed VIP kingitused",
    subtitle: "Erilised akrüülkarbid graveeritud või lõigatud logoga ja trükitud šokolaadiga teie ettevõtte stiilis — ülim kingitus VIP klientidele.",
    items: [
      { title: "Šokolaadi hobuseraud Pullmanile", description: "Tumedast šokolaadist hobuseraud logoga akrüülkarbis — eksklusiivne jõulukingitus.", alt: "Pullmani šokolaadi hobuseraud akrüülkarbis" },
      { title: "Hobuseraud — lähivõte", description: "Detailne tumedast šokolaadist hobuseraud Pullmani logoga — käsitöö.", alt: "Lähivõte šokolaadi hobuserauast Pullmani logoga" },
      { title: "Noodid šokolaadil", description: "Valge šokolaad trükitud nootidega akrüülkarbis — unikaalne kingitus.", alt: "Valge šokolaad nootidega akrüülkarbis klaveri juures" },
      { title: "Noodid — lähivõte", description: "Nootide trükk valgel šokolaadil — individuaalne disain.", alt: "Lähivõte nootidest valgel šokolaadil" },
      { title: "Šokolaadiga kaetud maasikad", description: "Värsked maasikad šokolaadis südametega akrüülkarbis graveeringuga.", alt: "Šokolaadiga kaetud maasikad südametega akrüülkarbis" },
      { title: "Akrüülkarp logoga", description: "Elegantne läbipaistev karp graveeritud ettevõtte logoga, täidetud premium šokolaadiga.", alt: "VIP kingitus — akrüülkarp logoga ja Belgia šokolaadiga" },
      { title: "Karp kuldse aktsendiga", description: "Eksklusiivne esitluskarp logoga ja kuldselt pakendatud šokolaadidega.", alt: "Akrüül kingituskarp logoga ja kuldsete šokolaadidega" },
      { title: "Erimaitsete kollektsioon", description: "Belgia šokolaad apelsini, maasika, cappuccino, karamelli, mee ja laimi maitsetega.", alt: "Premium Belgia šokolaadikogu erimaistega" },
    ],
    standardHeading: "Standardne Belgia šokolaad",
    standardBrand: "Belcolade — premium Belgia šokolaad",
    standardFlavors: ["Piimašokolaad", "Valge šokolaad", "Tume šokolaad"],
    specialHeading: "Erimaitseline šokolaad",
    specialBrand: "Callebaut — maailmatasemel Belgia šokolaad",
    specialFlavors: ["Apelsini šokolaad", "Maasika šokolaad", "Cappuccino šokolaad", "Karamelli šokolaad", "Mee šokolaad", "Laimi šokolaad"],
    ctaButton: "Küsi VIP pakkumist",
  },
  lt: {
    badge: "VIP Dovanos",
    heading: "Ekskliuzyvios VIP dovanos",
    subtitle: "Ypatingos akrilinės dėžutės su graviruotu ar išpjautu logotipu ir atspaustu šokoladu jūsų korporatyviniu stiliumi — puiki dovana VIP klientams.",
    items: [
      { title: "Šokolado pasaga Pullman viešbučiui", description: "Tamsaus šokolado pasaga su logotipu akrilinėje dėžutėje — ekskliuzyvus kalėdinis dovanėlė.", alt: "Pullman šokolado pasaga akrilinėje dėžutėje" },
      { title: "Pasaga — artimas vaizdas", description: "Detalizuota tamsaus šokolado pasaga su Pullman logotipu — rankų darbas.", alt: "Artimas vaizdas šokolado pasagos su Pullman logotipu" },
      { title: "Natos ant šokolado", description: "Baltas šokoladas su atspausdintomis natomis akrilinėje dėžutėje — unikali dovana.", alt: "Baltas šokoladas su natomis akrilinėje dėžutėje prie pianino" },
      { title: "Natos — artimas vaizdas", description: "Natų spauda ant balto šokolado — individualus dizainas.", alt: "Artimas vaizdas natų ant balto šokolado" },
      { title: "Braškės šokolade", description: "Šviežios braškės šokolade su širdelėmis akrilinėje dėžutėje su graviūra.", alt: "Braškės šokolade su širdelėmis akrilinėje dėžutėje" },
      { title: "Akrilinė dėžutė su logotipu", description: "Elegantiška permatoma dėžutė su graviruotu įmonės logotipu, pripildyta premium šokolado.", alt: "VIP dovana — akrilinė dėžutė su logotipu ir belgiško šokolado" },
      { title: "Dėžutė su aukso akcentais", description: "Eksklusivinė prezentacinė dėžutė su logotipu ir aukso įpakavimo šokoladais.", alt: "Akrilinė dovanų dėžutė su logotipu ir aukso šokoladais" },
      { title: "Specialių skonių kolekcija", description: "Belgiškas šokoladas apelsinų, braškių, cappuccino, karamelės, medaus ir laimų skoniais.", alt: "Premium belgiško šokolado kolekcija su specialiais skoniais" },
    ],
    standardHeading: "Standartinis belgiškas šokoladas",
    standardBrand: "Belcolade — premium belgiškas šokoladas",
    standardFlavors: ["Pieninis šokoladas", "Baltasis šokoladas", "Juodasis šokoladas"],
    specialHeading: "Specialių skonių šokoladas",
    specialBrand: "Callebaut — pasaulinio lygio belgiškas šokoladas",
    specialFlavors: ["Apelsinų šokoladas", "Braškių šokoladas", "Cappuccino šokoladas", "Karamelės šokoladas", "Medaus šokoladas", "Laimų šokoladas"],
    ctaButton: "Užklausti VIP pasiūlymą",
  },
});
