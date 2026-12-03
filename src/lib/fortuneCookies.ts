// Fortune cookies can hold completely any customer text; every cookie product
// must tell the buyer to send their texts by email.
export const FORTUNE_COOKIE_EMAIL = "info@luxurychocolate.lv";

export const FORTUNE_COOKIE_CATEGORY_SLUGS = [
  "laimes-cepumi",
  "laimes-cepumi-6-cm",
  "sokolades-laimes-pakavs",
  "lc-fortune-cookies",
];

// Preparation fees, chocolate-selection add-ons, mould creation and the 50%
// invoice lines are services sold next to the cookies, not cookies themselves.
const SERVICE_NAME_PATTERN = /sagatavosana|izv[Ēe]le apdrukai|jaunas formas izveide|50%\s*(priek|pēc)/i;

export interface FortuneCookieCandidate {
  slug?: string | null;
  name?: string | null;
  categorySlug?: string | null;
}

export function isFortuneCookieProduct(product: FortuneCookieCandidate): boolean {
  const name = product.name ?? "";
  if (SERVICE_NAME_PATTERN.test(`${name} ${product.slug ?? ""}`)) return false;
  if (product.categorySlug && FORTUNE_COOKIE_CATEGORY_SLUGS.includes(product.categorySlug)) return true;
  return /laimes[- ]cepum|fortune[- ]cookie/i.test(`${product.slug ?? ""} ${name}`);
}

export interface FortuneCookieTextNote {
  title: string;
  body: string;
  email: string;
}

const NOTES: Record<string, FortuneCookieTextNote> = {
  lv: {
    title: "Jūsu teksts katrā cepumā",
    body:
      "Laimes cepumos varam ielikt pilnīgi jebkurus jūsu tekstus — vēlējumu, apsveikumu, citātu vai uzņēmuma ziņojumu. " +
      `Nosūtiet savus tekstus uz e-pastu ${FORTUNE_COOKIE_EMAIL}, un mēs tos ievietosim katrā cepumā.`,
    email: FORTUNE_COOKIE_EMAIL,
  },
  ru: {
    title: "Ваш текст в каждом печенье",
    body:
      "В fortune cookies мы можем положить абсолютно любые ваши тексты — пожелание, поздравление, цитату или сообщение компании. " +
      `Отправьте свои тексты на ${FORTUNE_COOKIE_EMAIL}, и мы вложим их в каждое печенье.`,
    email: FORTUNE_COOKIE_EMAIL,
  },
  en: {
    title: "Your text in every cookie",
    body:
      "We can put completely any texts you like inside the fortune cookies — a wish, a greeting, a quote or your company message. " +
      `Send your texts to ${FORTUNE_COOKIE_EMAIL} and we will place them in every cookie.`,
    email: FORTUNE_COOKIE_EMAIL,
  },
};

export function fortuneCookieTextNote(lang: string): FortuneCookieTextNote {
  return NOTES[lang] ?? NOTES.en;
}
