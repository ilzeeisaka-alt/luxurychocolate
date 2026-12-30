import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useNavigate } from "react-router-dom";
import { Printer, ChevronLeft, Loader2, Download, CreditCard, Eye, Upload } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSeo } from "@/hooks/useSeo";
import { toast } from "@/hooks/use-toast";
import { pickI18n, useCurrentLang } from "@/i18n/useCurrentLang";
import { tUI } from "@/i18n/uiStrings";
import logoUrl from "@/assets/luxury-chocolate-logo.jpg";
import chocoTimeUrl from "@/assets/its-choco-time.png";
import { Check } from "lucide-react";
import { buyerDraftKey, repeatCustomerDefaults } from "@/lib/repeatCustomer";
import { checkoutBuyerDetails } from "@/lib/checkoutBuyerDraft";
import { formatWeightKg } from "@/lib/weight";
import { isPrepFeeProduct } from "@/lib/prepFee";

interface LogoRef { url: string; filename: string; quantity?: number }
interface CartLine {
  id: string;
  quantity: number;
  logo_url: string | null;
  logo_filename: string | null;
  logos: LogoRef[] | null;
  notes?: string | null;
  product: {
    id: string;
    slug?: string;
    name: string;
    name_i18n: Record<string, unknown> | null;
    price_cents: number;
    currency: string;
    weight_grams: number | null;
  } | null;
}

const SHIPPING_OPTIONS: Record<string, { labelKey: keyof ReturnType<typeof tUI>; lvLabel: string; cents: number }> = {
  pickup: { labelKey: "shipPickup", lvLabel: "Izņemt uz vietas — Kandavas iela 29A, Rīga", cents: 0 },
  venipak_pakomats: { labelKey: "shipVenipakPakomats", lvLabel: "Venipak pakomāts", cents: 1000 },
  courier_riga: { labelKey: "shipCourierRiga", lvLabel: "Piegāde Rīgā", cents: 3025 },
  venipak_lv: { labelKey: "shipVenipakLv", lvLabel: "Venipak Latvija", cents: 5500 },
  venipak_baltic: { labelKey: "shipVenipakBaltic", lvLabel: "Venipak Baltija", cents: 6000 },
  venipak_scandi: { labelKey: "shipVenipakScandi", lvLabel: "Venipak Skandināvija", cents: 8000 },
  venipak_eu: { labelKey: "shipVenipakEu", lvLabel: "Venipak Eiropa", cents: 10000 },
  venipak_world: { labelKey: "shipVenipakWorld", lvLabel: "Venipak Pasaule", cents: 20000 },
};

const INVOICE_TEXT = {
  en: {
    backToCart: "Back to cart",
    print: "Print",
    savePdf: "Save PDF",
    saveInvoice: "Save invoice",
    payNow: "Pay now",
    payInvoice: "Pay invoice",
    confirmOrder: "Confirm order",
    viewVisualization: "Visualization",
    logoForVisualization: "Your logo for the visualization",
    logoForVisualizationHint: "Upload your logo — it will appear on the order visualization next to the product.",
    uploadLogo: "Upload logo",
    changeLogo: "Change logo",
    noLogoYet: "No logo added yet",
    buyerDetails: "Invoice recipient details",
    companyPlaceholder: "Company / person name",
    regPlaceholder: "Registration number",
    contactPlaceholder: "Contact person (name, surname)",
    vatPlaceholder: "VAT number (optional)",
    phonePlaceholder: "Phone",
    addressPlaceholder: "Legal address",
    emailPlaceholder: "Email",
    eventDatePlaceholder: "Event date / time",
    eventDateLabel: "Event date / time",
    eventNamePlaceholder: "Event name",
    eventNameLabel: "Event name",
    deliveryAddressPlaceholder: "Delivery address",
    deliveryAddressLabel: "Delivery address",
    shippingMethod: "Shipping method",
    proformaTitle: "Prepayment invoice",
    invoiceNo: "No.",
    issued: "Issued",
    due: "Payment due",
    legalAddress: "Legal address",
    actualAddress: "Office address",
    seller: "Seller",
    buyer: "Buyer",
    vatReg: "VAT reg. no.",
    boardMember: "Board member",
    regNo: "Reg. No.",
    contactPerson: "Contact person",
    itemName: "Name",
    quantity: "Qty.",
    price: "Price",
    sum: "Sum",
    withYourLogo: "with your logo",
    withLogos: (n: number) => `with ${n} logos`,
    shipping: "Shipping",
    subtotalExVat: "Amount excl. VAT",
    vat: "VAT 21%",
    vatReverse: "VAT 21% (reverse charge — 0%)",
    reverseNote: "Reverse charge — VAT is accounted for by the recipient (Art. 196 of EU VAT Directive 2006/112/EC).",
    viesChecking: "Checking VIES…",
    viesValid: "Verified in VIES",
    viesInvalid: "Not found in VIES",
    viesSource: "Source: ec.europa.eu/taxation_customs/vies",
    totalPayable: "Total payable",
    totalWeight: "Total weight",
    weightPerPiece: "Weight/pc",
    bankTransfer: "Payment by bank transfer",
    recipient: "Recipient",
    companyRegNo: "Reg. no.",
    bank: "Bank",
    account: "Account",
    productionAfterPayment: "We will start preparing the order after payment is received. For questions: info@luxurychocolate.lv",
    productionTerms: "Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us.",
    proformaNote: "This is a prepayment (proforma) invoice. The final invoice will be issued after payment.",
    cartEmpty: "Cart is empty.",
    goToShop: "Go to shop",
    missingDetailsTitle: "Missing details",
    missingDetailsDesc: "Please fill in at least the company name and email.",
    orderConfirmedTitle: "Order confirmed",
    orderConfirmedDesc: (n: string) => `Order no. ${n}. We will send payment instructions to your email.`,
    errorTitle: "Error",
    confirmError: "Could not confirm the order. Please try again.",
    prepChocolate: "Preparation for chocolate production",
    agencyDiscount: "Agency discount",
    agencyDiscountApply: "Apply agency discount",
  },

  lv: {
    backToCart: "Atpakaļ uz grozu",
    print: "Drukāt",
    savePdf: "Saglabāt PDF",
    saveInvoice: "Saglabāt rēķinu",
    payNow: "Maksāt tagad",
    payInvoice: "Apmaksāt rēķinu",
    confirmOrder: "Apstiprināt pasūtījumu",
    viewVisualization: "Vizualizācija",
    logoForVisualization: "Jūsu logo vizualizācijai",
    logoForVisualizationHint: "Augšupielādējiet savu logo — tas parādīsies pasūtījuma vizualizācijā pie produkta.",
    uploadLogo: "Augšupielādēt logo",
    changeLogo: "Nomainīt logo",
    noLogoYet: "Logo vēl nav pievienots",
    buyerDetails: "Rēķina saņēmēja rekvizīti",
    companyPlaceholder: "Uzņēmuma / personas nosaukums",
    regPlaceholder: "Reģistrācijas numurs",
    contactPlaceholder: "Kontaktpersona (vārds, uzvārds)",
    vatPlaceholder: "PVN numurs (neobligāti)",
    phonePlaceholder: "Telefons",
    addressPlaceholder: "Juridiskā adrese",
    emailPlaceholder: "E-pasts",
    eventDatePlaceholder: "Pasākuma datums / laiks",
    eventDateLabel: "Pasākuma datums / laiks",
    eventNamePlaceholder: "Pasākuma nosaukums",
    eventNameLabel: "Pasākuma nosaukums",
    deliveryAddressPlaceholder: "Piegādes adrese",
    deliveryAddressLabel: "Piegādes adrese",
    shippingMethod: "Piegādes veids",
    proformaTitle: "Priekšapmaksas rēķins",
    invoiceNo: "Nr.",
    issued: "Izrakstīts",
    due: "Apmaksas termiņš",
    legalAddress: "Jur. adrese",
    actualAddress: "Fakt. adrese",
    seller: "Pārdevējs",
    buyer: "Pircējs",
    vatReg: "PVN Reģ.nr.",
    boardMember: "Valdes locekle",
    regNo: "Reģ. Nr.",
    contactPerson: "Kontaktpersona",
    itemName: "Nosaukums",
    quantity: "Daudz.",
    price: "Cena",
    sum: "Summa",
    withYourLogo: "ar Jūsu logo",
    withLogos: (n: number) => `ar ${n} logo`,
    shipping: "Piegāde",
    subtotalExVat: "Summa bez PVN",
    vat: "PVN 21%",
    vatReverse: "PVN 21% (apgrieztā maksāšanas kārtība — 0%)",
    reverseNote: "Apgrieztā PVN maksāšanas kārtība — PVN aprēķina un maksā pakalpojuma saņēmējs (PVN direktīvas 2006/112/EK 196. pants).",
    viesChecking: "Pārbauda VIES…",
    viesValid: "Verificēts VIES sistēmā",
    viesInvalid: "Nav atrasts VIES sistēmā",
    viesSource: "Avots: ec.europa.eu/taxation_customs/vies",
    totalPayable: "Kopā apmaksai",
    totalWeight: "Kopējais svars",
    weightPerPiece: "Svars/gab.",
    bankTransfer: "Apmaksa ar pārskaitījumu",
    recipient: "Saņēmējs",
    companyRegNo: "Reģ.nr.",
    bank: "Banka",
    account: "Konts",
    productionAfterPayment: "Pasūtījumu sāksim gatavot pēc apmaksas saņemšanas. Jautājumu gadījumā: info@luxurychocolate.lv",
    productionTerms: "Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.",
    proformaNote: "Šis ir priekšapmaksas (proforma) rēķins. Galīgais rēķins tiks izsniegts pēc apmaksas.",
    cartEmpty: "Grozs ir tukšs.",
    goToShop: "Doties uz veikalu",
    missingDetailsTitle: "Trūkst rekvizītu",
    missingDetailsDesc: "Lūdzu, aizpildi vismaz uzņēmuma nosaukumu un e-pastu.",
    orderConfirmedTitle: "Pasūtījums apstiprināts",
    orderConfirmedDesc: (n: string) => `Pasūtījuma nr. ${n}. Nosūtīsim apmaksas instrukcijas uz e-pastu.`,
    errorTitle: "Kļūda",
    confirmError: "Neizdevās apstiprināt pasūtījumu. Lūdzu, mēģini vēlreiz.",
    prepChocolate: "Sagatavošana šokolādes ražošanai",
    agencyDiscount: "Aģentūras atlaide",
    agencyDiscountApply: "Pielietot aģentūras atlaidi",
  },

  ru: {
    backToCart: "Назад в корзину",
    print: "Печать",
    savePdf: "Сохранить PDF",
    saveInvoice: "Сохранить счёт",
    payNow: "Оплатить сейчас",
    payInvoice: "Оплатить счёт",
    confirmOrder: "Подтвердить заказ",
    viewVisualization: "Визуализация",
    logoForVisualization: "Ваш логотип для визуализации",
    logoForVisualizationHint: "Загрузите свой логотип — он появится в визуализации заказа рядом с продуктом.",
    uploadLogo: "Загрузить логотип",
    changeLogo: "Заменить логотип",
    noLogoYet: "Логотип ещё не добавлен",
    buyerDetails: "Реквизиты получателя счёта",
    companyPlaceholder: "Название компании / имя частного лица",
    regPlaceholder: "Регистрационный номер",
    contactPlaceholder: "Контактное лицо (имя, фамилия)",
    vatPlaceholder: "Номер НДС (необязательно)",
    phonePlaceholder: "Телефон",
    addressPlaceholder: "Юридический адрес",
    emailPlaceholder: "Эл. почта",
    eventDatePlaceholder: "Дата / время мероприятия",
    eventDateLabel: "Дата / время мероприятия",
    eventNamePlaceholder: "Название мероприятия",
    eventNameLabel: "Название мероприятия",
    deliveryAddressPlaceholder: "Адрес доставки",
    deliveryAddressLabel: "Адрес доставки",
    shippingMethod: "Способ доставки",
    proformaTitle: "Счёт на предоплату",
    invoiceNo: "№",
    issued: "Выписан",
    due: "Срок оплаты",
    legalAddress: "Юр. адрес",
    actualAddress: "Факт. адрес",
    seller: "Продавец",
    buyer: "Покупатель",
    vatReg: "Рег. № НДС",
    boardMember: "Член правления",
    regNo: "Рег. №",
    contactPerson: "Контактное лицо",
    itemName: "Наименование",
    quantity: "Кол-во",
    price: "Цена",
    sum: "Сумма",
    withYourLogo: "с вашим логотипом",
    withLogos: (n: number) => `с ${n} логотипами`,
    shipping: "Доставка",
    subtotalExVat: "Сумма без НДС",
    vat: "НДС 21%",
    vatReverse: "НДС 21% (обратное начисление — 0%)",
    reverseNote: "Обратное начисление НДС — НДС уплачивает получатель (ст. 196 Директивы ЕС 2006/112/EC).",
    viesChecking: "Проверка в VIES…",
    viesValid: "Подтверждён в VIES",
    viesInvalid: "Не найден в VIES",
    viesSource: "Источник: ec.europa.eu/taxation_customs/vies",
    totalPayable: "Итого к оплате",
    totalWeight: "Общий вес",
    weightPerPiece: "Вес/шт.",
    bankTransfer: "Оплата банковским переводом",
    recipient: "Получатель",
    companyRegNo: "Рег. №",
    bank: "Банк",
    account: "Счёт",
    productionAfterPayment: "Мы начнём подготовку заказа после получения оплаты. По вопросам: info@luxurychocolate.lv",
    productionTerms: "Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами.",
    proformaNote: "Это счёт на предоплату (proforma). Окончательный счёт будет выдан после оплаты.",
    cartEmpty: "Корзина пуста.",
    goToShop: "Перейти в магазин",
    missingDetailsTitle: "Не хватает реквизитов",
    missingDetailsDesc: "Пожалуйста, заполните как минимум название компании и эл. почту.",
    orderConfirmedTitle: "Заказ подтверждён",
    orderConfirmedDesc: (n: string) => `Номер заказа ${n}. Мы отправим инструкции по оплате на вашу эл. почту.`,
    errorTitle: "Ошибка",
    confirmError: "Не удалось подтвердить заказ. Пожалуйста, попробуйте ещё раз.",
    prepChocolate: "Подготовка шоколадного производства",
    agencyDiscount: "Агентская скидка",
    agencyDiscountApply: "Применить агентскую скидку",
  },

  et: {
    backToCart: "Tagasi ostukorvi",
    print: "Prindi",
    savePdf: "Salvesta PDF",
    saveInvoice: "Salvesta arve",
    payNow: "Maksa kohe",
    payInvoice: "Maksa arve",
    confirmOrder: "Kinnita tellimus",
    viewVisualization: "Visualiseering",
    logoForVisualization: "Teie logo visualiseeringule",
    logoForVisualizationHint: "Laadige üles oma logo — see ilmub tellimuse visualiseeringul toote kõrval.",
    uploadLogo: "Laadi logo üles",
    changeLogo: "Vaheta logo",
    noLogoYet: "Logo pole veel lisatud",
    buyerDetails: "Arve saaja andmed",
    companyPlaceholder: "Ettevõtte / isiku nimi",
    regPlaceholder: "Registrinumber",
    contactPlaceholder: "Kontaktisik (eesnimi, perekonnanimi)",
    vatPlaceholder: "KMKR number (valikuline)",
    phonePlaceholder: "Telefon",
    addressPlaceholder: "Juriidiline aadress",
    emailPlaceholder: "E-post",
    eventDatePlaceholder: "Ürituse kuupäev / kellaaeg",
    eventDateLabel: "Ürituse kuupäev / kellaaeg",
    eventNamePlaceholder: "Ürituse nimi",
    eventNameLabel: "Ürituse nimi",
    deliveryAddressPlaceholder: "Tarneaadress",
    deliveryAddressLabel: "Tarneaadress",
    shippingMethod: "Tarneviis",
    proformaTitle: "Ettemaksuarve",
    invoiceNo: "Nr.",
    issued: "Väljastatud",
    due: "Maksetähtaeg",
    legalAddress: "Jur. aadress",
    actualAddress: "Tegelik aadress",
    seller: "Müüja",
    buyer: "Ostja",
    vatReg: "KMKR nr.",
    boardMember: "Juhatuse liige",
    regNo: "Reg. nr.",
    contactPerson: "Kontaktisik",
    itemName: "Nimetus",
    quantity: "Kogus",
    price: "Hind",
    sum: "Summa",
    withYourLogo: "teie logoga",
    withLogos: (n: number) => `${n} logoga`,
    shipping: "Tarne",
    subtotalExVat: "Summa ilma käibemaksuta",
    vat: "Käibemaks 21%",
    vatReverse: "Käibemaks 21% (pöördmaksustamine — 0%)",
    reverseNote: "Pöördmaksustamine — käibemaksu arvestab ja tasub saaja (EL käibemaksudirektiivi 2006/112/EÜ art. 196).",
    viesChecking: "VIES kontroll…",
    viesValid: "Kinnitatud VIES-is",
    viesInvalid: "Ei leitud VIES-ist",
    viesSource: "Allikas: ec.europa.eu/taxation_customs/vies",
    totalPayable: "Kokku tasumisele",
    totalWeight: "Kogukaal",
    weightPerPiece: "Kaal/tk",
    bankTransfer: "Tasumine pangaülekandega",
    recipient: "Saaja",
    companyRegNo: "Reg. nr.",
    bank: "Pank",
    account: "Konto",
    productionAfterPayment: "Alustame tellimuse ettevalmistamist pärast makse laekumist. Küsimuste korral: info@luxurychocolate.lv",
    productionTerms: "Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega.",
    proformaNote: "See on ettemaksuarve (proforma). Lõplik arve väljastatakse pärast makse laekumist.",
    cartEmpty: "Ostukorv on tühi.",
    goToShop: "Mine poodi",
    missingDetailsTitle: "Andmed puuduvad",
    missingDetailsDesc: "Palun täida vähemalt ettevõtte nimi ja e-post.",
    orderConfirmedTitle: "Tellimus kinnitatud",
    orderConfirmedDesc: (n: string) => `Tellimuse nr. ${n}. Saadame maksejuhised teie e-postile.`,
    errorTitle: "Viga",
    confirmError: "Tellimuse kinnitamine ebaõnnestus. Palun proovi uuesti.",
    prepChocolate: "Šokolaadi tootmise ettevalmistus",
    agencyDiscount: "Agentuuri allahindlus",
    agencyDiscountApply: "Rakenda agentuuri allahindlus",
  },

};

const getInvoiceText = (lang: string) => INVOICE_TEXT[lang as keyof typeof INVOICE_TEXT] ?? INVOICE_TEXT.en;

// Inserts a zero-width space after the first character so iOS cannot auto-detect
// the string as an email/phone and draw its link decoration (strikethrough) over it.
const undetectable = (s: string) => (s ? s.charAt(0) + "\u200B" + s.slice(1) : s);

const fmt = (cents: number, currency = "EUR", lang = "lv") =>
  new Intl.NumberFormat(lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : lang === "et" ? "et-EE" : "lv-LV", { style: "currency", currency }).format(cents / 100);

const localizeProductName = (name: string, lang: string, tx: ReturnType<typeof getInvoiceText>) => {
  const norm = name.trim().toLowerCase().replace(/\.$/, "");
  if ((lang === "ru" || lang === "et") && norm === "sagatavošana šokolādes ražošanai") return tx.prepChocolate;
  return name;
};

const formatEventDateTime = (value: string, locale: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const dateTime = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (dateTime) {
    const [, y, m, d, h, min] = dateTime;
    const parsed = new Date(Number(y), Number(m) - 1, Number(d), Number(h), Number(min));
    if (!isNaN(parsed.getTime())) return parsed.toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  }
  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    const [, y, m, d] = dateOnly;
    const parsed = new Date(Number(y), Number(m) - 1, Number(d));
    if (!isNaN(parsed.getTime())) return parsed.toLocaleDateString(locale);
  }
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) return parsed.toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  return trimmed;
};

const Rekins = () => {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = useIsAdmin(user?.id);
  const navigate = useNavigate();
  const lang = useCurrentLang();
  const t = tUI(lang);
  const tx = getInvoiceText(lang);
  const withLang = useCallback((path: string) => {
    if (!lang || lang === "lv") return path;
    return `${path}${path.includes("?") ? "&" : "?"}lang=${lang}`;
  }, [lang]);
  const [items, setItems] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);

  // Buyer (customer) details — persisted in localStorage so they survive reloads / navigation
  const STORAGE_KEY = user ? buyerDraftKey(user.id) : "invoice_buyer_form:signed-out";
  const [loadedBuyerUser, setLoadedBuyerUser] = useState<string | null>(null);
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  })();
  const [buyerCompany, setBuyerCompany] = useState<string>(saved.company ?? "");
  const [buyerContact, setBuyerContact] = useState<string>(saved.contact ?? "");
  const [buyerVat, setBuyerVat] = useState<string>(saved.vat ?? "");
  const [buyerRegNr, setBuyerRegNr] = useState<string>(saved.regNr ?? "");
  const [buyerAddress, setBuyerAddress] = useState<string>(saved.address ?? "");
  const [buyerEmail, setBuyerEmail] = useState<string>(saved.email ?? "");
  const [buyerPhone, setBuyerPhone] = useState<string>(saved.phone ?? "");
  const [eventName, setEventName] = useState<string>(saved.eventName ?? "");
  const [eventDate, setEventDate] = useState<string>(saved.eventDate ?? "");
  const eventDateInputRef = useRef<HTMLInputElement>(null);
  const eventDateHeaderRef = useRef<HTMLSpanElement>(null);
  const eventDateBuyerRef = useRef<HTMLSpanElement>(null);
  const [deliveryAddress, setDeliveryAddress] = useState<string>(saved.deliveryAddress ?? "");
  const [shippingId, setShippingId] = useState<string>(
    () => sessionStorage.getItem("shipping_id") || "pickup",
  );
  const [agencyDiscountOn, setAgencyDiscountOn] = useState<boolean>(saved.agencyOn ?? false);
  const [agencyDiscountPct, setAgencyDiscountPct] = useState<number>(typeof saved.agencyPct === "number" ? saved.agencyPct : 20);
  const [halfModeRaw, setHalfMode] = useState<"none" | "prepay" | "postpay">("none");
  const halfMode = isAdmin ? halfModeRaw : "none";
  const halfBtn = (m: "prepay" | "postpay") =>
    m === "prepay"
      ? (lang === "ru" ? "Счёт на 50% предоплату" : lang === "et" ? "50% ettemaksu arve" : lang === "lv" ? "50% priekšapmaksas rēķins" : "50% prepayment invoice")
      : (lang === "ru" ? "Счёт на 50% постоплату" : lang === "et" ? "50% järelmaksu arve" : lang === "lv" ? "50% pēcapmaksa rēķins" : "50% postpayment invoice");
  const halfDue = (m: "prepay" | "postpay") =>
    m === "prepay"
      ? (lang === "ru" ? "Предоплата 50% к оплате" : lang === "et" ? "50% ettemaks tasumisele" : lang === "lv" ? "50% priekšapmaksa apmaksai" : "50% prepayment due")
      : (lang === "ru" ? "Постоплата 50% (после выполнения) к оплате" : lang === "et" ? "50% järelmaks (pärast täitmist) tasumisele" : lang === "lv" ? "Pēcapmaksa 50% (pēc izpildes) apmaksai" : "Postpayment 50% (after completion) due");
  const halfOther = (m: "prepay" | "postpay") =>
    m === "prepay"
      ? (lang === "ru" ? "Остаток 50% (после выполнения)" : lang === "et" ? "Ülejäänud 50% (pärast täitmist)" : lang === "lv" ? "Atlikušie 50% (pēc izpildes)" : "Remaining 50% (after completion)")
      : (lang === "ru" ? "Предоплата 50% (до выполнения)" : lang === "et" ? "Ettemaks 50% (enne täitmist)" : lang === "lv" ? "Priekšapmaksa 50% (pirms izpildes)" : "Prepayment 50% (before completion)");
  const halfFileTag = (m: "prepay" | "postpay") =>
    m === "prepay"
      ? (lang === "ru" ? "50predoplaty" : lang === "et" ? "50ettemaks" : lang === "lv" ? "50priekšapmaksa" : "50prepayment")
      : (lang === "ru" ? "50postplata" : lang === "et" ? "50jarelmaks" : lang === "lv" ? "50pecapmaksa" : "50postpayment");


  // Persist on every change
  useEffect(() => {
    if (!user || loadedBuyerUser !== user.id) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        company: buyerCompany, contact: buyerContact, vat: buyerVat, regNr: buyerRegNr,
        address: buyerAddress, email: buyerEmail, phone: buyerPhone,
        eventName, eventDate, deliveryAddress,
        agencyOn: agencyDiscountOn, agencyPct: agencyDiscountPct,
      }),
    );
  }, [user, loadedBuyerUser, STORAGE_KEY, buyerCompany, buyerContact, buyerVat, buyerRegNr, buyerAddress, buyerEmail, buyerPhone, eventName, eventDate, deliveryAddress, agencyDiscountOn, agencyDiscountPct]);

  const updateEventDate = useCallback((value: string) => {
    setEventDate(value);
    const locale = lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : lang === "et" ? "et-EE" : "lv-LV";
    const displayValue = formatEventDateTime(value, locale) || "_______________";
    if (eventDateHeaderRef.current) eventDateHeaderRef.current.textContent = displayValue;
    if (eventDateBuyerRef.current) eventDateBuyerRef.current.textContent = displayValue;
    try {
      const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, eventDate: value }));
    } catch {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ eventDate: value }));
    }
  }, [lang, STORAGE_KEY]);

  // Browsers can restore or commit datetime-local values without React receiving
  // the synthetic change event. Listen to the native field as well and poll its
  // actual displayed value so the printable invoice always mirrors the form.
  useEffect(() => {
    const input = eventDateInputRef.current;
    const syncVisibleEventDate = () => {
      const visibleValue = input?.value ?? "";
      const locale = lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : lang === "et" ? "et-EE" : "lv-LV";
      const displayValue = formatEventDateTime(visibleValue, locale) || "_______________";
      if (eventDateHeaderRef.current) eventDateHeaderRef.current.textContent = displayValue;
      if (eventDateBuyerRef.current) eventDateBuyerRef.current.textContent = displayValue;
      setEventDate((current) => {
        if (!visibleValue || visibleValue === current) return current;
        try {
          const savedForm = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...savedForm, eventDate: visibleValue }));
        } catch {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ eventDate: visibleValue }));
        }
        return visibleValue;
      });
    };
    input?.addEventListener("input", syncVisibleEventDate);
    input?.addEventListener("change", syncVisibleEventDate);
    input?.addEventListener("blur", syncVisibleEventDate);
    syncVisibleEventDate();
    const timer = window.setInterval(syncVisibleEventDate, 150);
    window.addEventListener("pageshow", syncVisibleEventDate);
    window.addEventListener("focus", syncVisibleEventDate);
    return () => {
      input?.removeEventListener("input", syncVisibleEventDate);
      input?.removeEventListener("change", syncVisibleEventDate);
      input?.removeEventListener("blur", syncVisibleEventDate);
      window.clearInterval(timer);
      window.removeEventListener("pageshow", syncVisibleEventDate);
      window.removeEventListener("focus", syncVisibleEventDate);
    };
  }, [lang, STORAGE_KEY]);


  const invoiceNumber = useMemo(() => {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    return `PRO-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }, []);
  const dateLocale = lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : "lv-LV";
  const today = useMemo(() => new Date().toLocaleDateString(dateLocale), [dateLocale]);
  const dueDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toLocaleDateString(dateLocale);
  }, [dateLocale]);
  const eventDateDisplay = useMemo(() => formatEventDateTime(eventDate, dateLocale), [eventDate, dateLocale]);

  useSeo({
    title: `${tx.proformaTitle} — Luxury Chocolate`,
    description: lang === "ru" ? "Создайте, сохраните и оплатите счёт." : "Izveido un saglabā rēķinu pirms apmaksas.",
    path: "/rekins",
  });

  useEffect(() => {
    if (!authLoading && !user) navigate(`/auth?redirect=${encodeURIComponent(withLang("/rekins"))}${lang !== "lv" ? `&lang=${lang}` : ""}`, { replace: true });
  }, [authLoading, user, navigate, withLang, lang]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("cart_items")
      .select("id, quantity, logo_url, logo_filename, logos, notes, product:products(id, slug, name, name_i18n, price_cents, currency, weight_grams)")
      .eq("user_id", user.id);
    setItems((data ?? []) as unknown as CartLine[]);
    // Prefill from profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("company_name, vat_number, registration_number, legal_address, legal_city, legal_postal_code, legal_country, phone, email, first_name, last_name")
      .eq("user_id", user.id)
      .maybeSingle();
    const { data: previous } = await supabase.from("orders")
      .select("user_id,company_name,customer_name,customer_email,customer_phone,vat_number,shipping_address,notes")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const defaults = repeatCustomerDefaults(user.id, user.email, previous, profile);
    let draft: Record<string, unknown> = {};
    try { draft = JSON.parse(localStorage.getItem(buyerDraftKey(user.id)) || "{}"); } catch { /* Use saved order instead. */ }
    const value = (key: keyof typeof defaults) => typeof draft[key] === "string" ? String(draft[key]) : defaults[key];
    setBuyerCompany(value("company"));
    setBuyerContact(value("contact"));
    setBuyerVat(value("vat"));
    setBuyerRegNr(value("regNr"));
    setBuyerAddress(value("address"));
    setBuyerPhone(value("phone"));
    setBuyerEmail(value("email"));
    setDeliveryAddress(value("deliveryAddress"));
    setEventName(typeof draft.eventName === "string" ? draft.eventName : "");
    setEventDate(typeof draft.eventDate === "string" ? draft.eventDate : "");
    const checkoutDetails = checkoutBuyerDetails(localStorage, user.id);
    setAgencyDiscountOn(checkoutDetails.agencyDiscountOn);
    setAgencyDiscountPct(checkoutDetails.agencyDiscountPct);
    setLoadedBuyerUser(user.id);
    setLoading(false);
  }, [user]);

  useEffect(() => { if (user) load(); }, [user, load]);
  useEffect(() => {
    // A guest cart moved to this account after sign-in arrives a moment later.
    window.addEventListener("cart-moved", load);
    return () => window.removeEventListener("cart-moved", load);
  }, [load]);

  const validItems = items.filter((i) => i.product);
  // "Sagatavošana šokolādes ražošanai" is a service — it never gets a logo slot.
  const logoItems = validItems.filter((i) =>
    !isPrepFeeProduct({ id: i.product!.id, slug: i.product!.slug, name: i.product!.name })
  );
  const currency = validItems[0]?.product?.currency ?? "EUR";
  const subtotal = validItems.reduce((s, i) => s + (i.product?.price_cents ?? 0) * i.quantity, 0);
  const totalWeightGrams = validItems.reduce((s, i) => s + (i.product?.weight_grams ?? 0) * i.quantity, 0);
  const fmtKg = (g: number) => formatWeightKg(g, lang);
  const shipping = SHIPPING_OPTIONS[shippingId] ?? SHIPPING_OPTIONS.pickup;
  const shippingLabel = String(t[shipping.labelKey] ?? shipping.lvLabel);
  // Agency discount (applied to products subtotal, VAT-inclusive)
  const agencyPctClamped = Math.max(0, Math.min(100, Number.isFinite(agencyDiscountPct) ? agencyDiscountPct : 0));
  const agencyDiscountCents = agencyDiscountOn && isAdmin ? Math.round(subtotal * (agencyPctClamped / 100)) : 0;
  const subtotalAfterDiscount = subtotal - agencyDiscountCents;
  // VAT included (21%) — show breakdown
  const vatRate = 0.21;
  // EU VAT number prefixes (excluding LV — domestic sales keep 21% VAT)
  const EU_VAT_PREFIXES = ["AT","BE","BG","CY","CZ","DE","DK","EE","EL","GR","ES","FI","FR","HR","HU","IE","IT","LT","LU","MT","NL","PL","PT","RO","SE","SI","SK","XI"];
  const normalizedVat = buyerVat.replace(/[\s-]/g, "").toUpperCase();
  const vatPrefix = normalizedVat.slice(0, 2);
  const isReverseCharge = EU_VAT_PREFIXES.includes(vatPrefix) && normalizedVat.length >= 4;
  const grossTotal = subtotalAfterDiscount + shipping.cents;
  const totalExVat = Math.round(grossTotal / (1 + vatRate));
  const vatAmount = isReverseCharge ? 0 : grossTotal - totalExVat;
  const total = isReverseCharge ? totalExVat : grossTotal;


  const invoiceRef = useRef<HTMLDivElement | null>(null);
  const [savingPdf, setSavingPdf] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // VIES verification of buyer VAT number
  type ViesResult = { valid: boolean; name?: string | null; address?: string | null; requestDate?: string } | null;
  const [viesStatus, setViesStatus] = useState<"idle" | "checking" | "done">("idle");
  const [viesResult, setViesResult] = useState<ViesResult>(null);
  useEffect(() => {
    const v = buyerVat.replace(/[\s-]/g, "").toUpperCase();
    if (v.length < 4 || !/^[A-Z]{2}/.test(v)) {
      setViesStatus("idle"); setViesResult(null); return;
    }
    let cancelled = false;
    setViesStatus("checking");
    const handle = setTimeout(async () => {
      try {
        const { data, error } = await supabase.functions.invoke("vies-check", { body: { vat: v } });
        if (cancelled) return;
        if (error) { setViesStatus("done"); setViesResult({ valid: false }); return; }
        setViesStatus("done");
        setViesResult(data as ViesResult);
      } catch {
        if (!cancelled) { setViesStatus("done"); setViesResult({ valid: false }); }
      }
    }, 600);
    return () => { cancelled = true; clearTimeout(handle); };
  }, [buyerVat]);

  const handlePrint = () => {
    const prefix = lang === "lv" ? "Rekins" : lang === "ru" ? "Schet" : lang === "et" ? "Arve" : "Invoice";
    const tag = halfMode === "none" ? "" : `_${halfFileTag(halfMode)}`;
    const prev = document.title;
    document.title = `${prefix}_${invoiceNumber}${tag}`;

    const restore = () => { document.title = prev; window.removeEventListener("afterprint", restore); };
    window.addEventListener("afterprint", restore);
    window.print();
    setTimeout(restore, 1000);
  };

  const handleSavePdf = async () => {
    if (!invoiceRef.current) return;
    setSavingPdf(true);
    try {
      const canvas = await html2canvas(invoiceRef.current, { scale: 1.5, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/jpeg", 0.82);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * imgW) / canvas.width;
      let heightLeft = imgH;
      let y = 0;
      pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH, undefined, "FAST");
      heightLeft -= pageH;
      while (heightLeft > 0) {
        y = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH, undefined, "FAST");
        heightLeft -= pageH;
      }
      const filePrefix = lang === "lv" ? "Rekins" : lang === "ru" ? "Schet" : lang === "et" ? "Arve" : "Invoice";
      const tag = halfMode === "none" ? "" : `_${halfFileTag(halfMode)}`;
      pdf.save(`${filePrefix}_${invoiceNumber}${tag}.pdf`);

    } finally {
      setSavingPdf(false);
    }
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      sessionStorage.setItem("invoice_buyer", JSON.stringify({
        company: buyerCompany, vat: buyerVat, regNr: buyerRegNr,
        address: buyerAddress, email: buyerEmail, phone: buyerPhone,
        invoiceNumber, eventName, eventDate, deliveryAddress,
      }));
      navigate(withLang("/kase"));
    } finally {
      setPaying(false);
    }
  };

  const [uploadingLogoFor, setUploadingLogoFor] = useState<string | null>(null);
  const logoInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleItemLogoUpload = async (item: CartLine, file: File) => {
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
    const allowed = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".pdf", ".bmp", ".heic", ".heif", ".tiff", ".tif"];
    if (!allowed.includes(ext)) {
      toast({ title: tx.errorTitle, description: `${file.name}: neatbalstīts formāts`, variant: "destructive" });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast({ title: tx.errorTitle, description: `${file.name}: pārsniedz 20MB`, variant: "destructive" });
      return;
    }
    setUploadingLogoFor(item.id);
    try {
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("client-logos")
        .upload(fileName, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("client-logos").getPublicUrl(fileName);
      const logos = [{ url: urlData.publicUrl, filename: file.name, quantity: item.quantity }];
      const { error: updateError } = await supabase
        .from("cart_items")
        .update({ logo_url: urlData.publicUrl, logo_filename: file.name, logos } as never)
        .eq("id", item.id);
      if (updateError) throw updateError;
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, logo_url: urlData.publicUrl, logo_filename: file.name, logos } : i)));
      toast({ title: file.name });
    } catch (e) {
      console.error(e);
      toast({ title: tx.errorTitle, description: tx.confirmError, variant: "destructive" });
    } finally {
      setUploadingLogoFor(null);
      const input = logoInputRefs.current[item.id];
      if (input) input.value = "";
    }
  };

  const handleConfirm = async (docType: "proforma" | "visualization" = "proforma") => {
    if (!buyerCompany || !buyerEmail) {
      toast({ title: tx.missingDetailsTitle, description: tx.missingDetailsDesc, variant: "destructive" });
      return;
    }
    if (!user) return;
    setConfirming(true);
    try {
      // 1. Create order
      const { data: orderData, error: orderErr } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          customer_email: buyerEmail,
          customer_name: buyerContact || buyerCompany,
          customer_phone: buyerPhone,
          company_name: buyerCompany,
          vat_number: buyerVat,
          shipping_address: deliveryAddress || buyerAddress,
          shipping_method: shippingLabel,
          notes: [
            buyerRegNr ? `Reģistrācijas numurs: ${buyerRegNr}` : null,
            buyerAddress ? `Juridiskā adrese: ${buyerAddress}` : null,
            eventName ? `Pasākuma nosaukums: ${eventName}` : null,
            eventDate ? `Pasākuma datums / laiks: ${eventDate}` : null,
            agencyDiscountCents > 0 ? `Agency discount: ${agencyPctClamped}% (-${(agencyDiscountCents / 100).toFixed(2)} ${currency})` : null,
          ].filter(Boolean).join("\n") || null,
          subtotal_cents: subtotalAfterDiscount,
          shipping_cents: shipping.cents,
          tax_cents: vatAmount,
          total_cents: total,
          currency,
          status: "pending",
        })
        .select("id, order_number")
        .single();
      if (orderErr || !orderData) throw orderErr || new Error(tx.confirmError);

      // 2. Create order items
      const orderItems = validItems.map((i) => ({
        order_id: orderData.id,
        product_id: i.product?.id ?? null,
        product_name: localizeProductName(pickI18n(i.product?.name_i18n, lang, i.product?.name ?? ""), lang, tx),
        product_type: "product",
        quantity: i.quantity,
        unit_price_cents: i.product?.price_cents ?? 0,
        total_price_cents: (i.product?.price_cents ?? 0) * i.quantity,
        logo_url: i.logo_url,
        logo_filename: i.logo_filename,
        logos: i.logos ?? [],
        // Client comments from the cart must reach the order and its documents.
        notes: i.notes ?? null,
        product_slug: i.product?.slug ?? null,
      }));
      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems as never);
      if (itemsErr) throw itemsErr;

      // 3. Clear cart
      await supabase.from("cart_items").delete().eq("user_id", user.id);

      // 4. Notify admin
      await supabase.functions.invoke("notify-admin", {
        body: {
          type: "order_confirmed",
          data: {
            orderNumber: orderData.order_number,
            invoiceNumber,
            company: buyerCompany,
            contact: buyerContact,
            regNr: buyerRegNr,
            vat: buyerVat,
            address: buyerAddress,
            email: buyerEmail,
            phone: buyerPhone,
            eventName,
            eventDate,
            eventDateDisplay,
            deliveryAddress,
            agencyDiscountPct: agencyPctClamped,
            agencyDiscountCents,
            shipping: shippingLabel,
            shippingCost: shipping.cents / 100,
            total: total / 100,
            currency,
            items: [
              ...validItems.map((i) => ({ name: localizeProductName(pickI18n(i.product!.name_i18n, lang, i.product!.name), lang, tx), qty: i.quantity, price: i.product!.price_cents / 100 })),
              ...(shipping.cents > 0 ? [{ name: `${tx.shipping}: ${shippingLabel}`, qty: 1, price: shipping.cents / 100 }] : []),
            ],
          },
        },
      });

      const { data: emailResult, error: emailError } = await supabase.functions.invoke("order-document-email", { body: { orderId: orderData.id } });
      if (emailError) toast({ title: "Pasūtījums saglabāts", description: "Dokumenti ir pieejami ekrānā, bet e-pastu neizdevās nosūtīt.", variant: "destructive" });
      else toast({ title: tx.orderConfirmedTitle, description: tx.orderConfirmedDesc(orderData.order_number) });
      navigate(`/account/orders/${orderData.id}?type=${docType}`);
    } catch (e) {
      toast({ title: tx.errorTitle, description: tx.confirmError, variant: "destructive" });
      console.error(e);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: inline !important; }
          .print-area { box-shadow: none !important; border: none !important; }
          body { background: white !important; }
        }
        .print-only { display: none; }
      `}</style>
      <div className="no-print"><Navbar /></div>
      <main className="container mx-auto px-4 pt-28 pb-16 max-w-5xl">
        <div className="no-print flex items-center justify-between mb-6">
          <button onClick={() => navigate(withLang("/grozs"))} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-4 h-4" /> {tx.backToCart}
          </button>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (<>
            <button
              onClick={() => setHalfMode((m) => (m === "prepay" ? "none" : "prepay"))}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${halfMode === "prepay" ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`}
            >
              {halfMode === "prepay" ? "✓ " : ""}{halfBtn("prepay")}
            </button>
            <button
              onClick={() => setHalfMode((m) => (m === "postpay" ? "none" : "postpay"))}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${halfMode === "postpay" ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`}
            >
              {halfMode === "postpay" ? "✓ " : ""}{halfBtn("postpay")}
            </button>
            </>)}

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-4 py-2.5 text-sm font-medium hover:bg-muted"
            >
              <Printer className="w-4 h-4" /> {tx.print}
            </button>
            <button
              onClick={handleSavePdf}
              disabled={savingPdf || validItems.length === 0}
              className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {savingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {tx.savePdf}
            </button>
            <button
              onClick={handlePay}
              disabled={paying || validItems.length === 0}
              className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:brightness-110 disabled:opacity-50"
            >
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              {tx.payNow}
            </button>
          </div>
        </div>

        {/* Buyer details form */}
        <section className="no-print bg-card border border-border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-medium text-foreground mb-4">{tx.buyerDetails}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className="rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.companyPlaceholder} value={buyerCompany} onChange={(e) => setBuyerCompany(e.target.value)} />
            <input className="rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.regPlaceholder} value={buyerRegNr} onChange={(e) => setBuyerRegNr(e.target.value)} />
            <input className="md:col-span-2 rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.contactPlaceholder} value={buyerContact} onChange={(e) => setBuyerContact(e.target.value)} />
            <input className="rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.vatPlaceholder} value={buyerVat} onChange={(e) => setBuyerVat(e.target.value)} />
            <input className="rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.phonePlaceholder} value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} />
            <input className="md:col-span-2 rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.addressPlaceholder} value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} />
            <input className="md:col-span-2 rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.emailPlaceholder} value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} />
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">{tx.eventNameLabel}</label>
              <input
                name="eventName"
                type="text"
                className="w-full rounded-md bg-background border border-border px-3 py-2 text-sm"
                placeholder={tx.eventNamePlaceholder}
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">{tx.eventDateLabel}</label>
              <input
                ref={eventDateInputRef}
                name="eventDate"
                type="datetime-local"
                autoComplete="off"
                className="w-full rounded-md bg-background border border-border px-3 py-2 text-sm"
                placeholder={tx.eventDatePlaceholder}
                value={eventDate}
                onChange={(e) => updateEventDate(e.target.value)}
                onInput={(e) => updateEventDate((e.target as HTMLInputElement).value)}
                onBlur={(e) => updateEventDate(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">{tx.deliveryAddressLabel}</label>
              <input className="w-full rounded-md bg-background border border-border px-3 py-2 text-sm" placeholder={tx.deliveryAddressPlaceholder} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">{tx.shippingMethod}</label>
            <select
              value={shippingId}
              onChange={(e) => { setShippingId(e.target.value); sessionStorage.setItem("shipping_id", e.target.value); }}
              className="w-full rounded-md bg-background border border-border px-3 py-2 text-sm"
            >
              {Object.entries(SHIPPING_OPTIONS).map(([id, o]) => (
                <option key={id} value={id}>
                  {String(t[o.labelKey] ?? o.lvLabel)} — {o.cents === 0 ? t.free : fmt(o.cents, currency, lang)}
                </option>
              ))}
            </select>
          </div>
          {isAdmin && (
          <div className="mt-4 flex items-center gap-3 flex-wrap">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={agencyDiscountOn}
                onChange={(e) => setAgencyDiscountOn(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              {tx.agencyDiscountApply}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={agencyDiscountPct}
                disabled={!agencyDiscountOn}
                onChange={(e) => setAgencyDiscountPct(Number(e.target.value))}
                className="w-20 rounded-md bg-background border border-border px-3 py-2 text-sm disabled:opacity-50"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </div>
          )}
        </section>

        {/* Client logo for the order visualization */}
        {!loading && logoItems.length > 0 && (
          <section className="no-print bg-card border border-border rounded-xl p-6 mb-6">
            <h2 className="text-lg font-medium text-foreground mb-1">{tx.logoForVisualization}</h2>
            <p className="text-sm text-muted-foreground mb-4">{tx.logoForVisualizationHint}</p>
            <div className="space-y-3">
              {logoItems.map((i) => {
                const logoName = i.logo_filename || (i.logos && i.logos[0]?.filename) || null;
                return (
                  <div key={i.id} className="flex items-center justify-between gap-3 flex-wrap rounded-lg border border-border px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {localizeProductName(pickI18n(i.product!.name_i18n, lang, i.product!.name), lang, tx)}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {logoName ?? tx.noLogoYet}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={uploadingLogoFor === i.id}
                      onClick={() => logoInputRefs.current[i.id]?.click()}
                      className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground hover:border-primary/50 transition-colors disabled:opacity-60"
                    >
                      {uploadingLogoFor === i.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      {logoName ? tx.changeLogo : tx.uploadLogo}
                    </button>
                    <input
                      ref={(el) => { logoInputRefs.current[i.id] = el; }}
                      type="file"
                      accept=".png,.gif,.jpg,.jpeg,.svg,.webp,.pdf,.bmp,.heic,.heif,.tiff,.tif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleItemLogoUpload(i, file);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Printable invoice */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : validItems.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
            {tx.cartEmpty} <button onClick={() => navigate(withLang("/veikals"))} className="text-primary underline">{tx.goToShop}</button>
          </div>
        ) : (
          <div ref={invoiceRef} className="print-area bg-white text-black rounded-xl border border-border p-10 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:justify-between items-start mb-8 gap-6">
              <div className="flex items-start gap-4">
                <img src={logoUrl} alt="Luxury Chocolate" className="w-20 h-20 object-contain" crossOrigin="anonymous" />
                <img src={chocoTimeUrl} alt="It's choco time" className="w-20 h-20 object-contain" crossOrigin="anonymous" />
                <div>
                  <h1 className="text-2xl font-bold">
                    {halfMode === "none"
                      ? tx.proformaTitle
                      : ({
                          lv: { prepay: "Priekšapmaksas rēķins 50%", postpay: "Pēcapmaksas rēķins 50%" },
                          ru: { prepay: "Счёт на предоплату 50%", postpay: "Счёт на постоплату 50%" },
                          et: { prepay: "Ettemaksuarve 50%", postpay: "Järelmaksuarve 50%" },
                        } as Record<string, Record<"prepay" | "postpay", string>>)[lang]?.[halfMode] ??
                        (halfMode === "prepay" ? "Prepayment invoice 50%" : "Postpayment invoice 50%")}
                  </h1>
                  <p className="text-sm mt-1">{tx.invoiceNo} {invoiceNumber}</p>
                  <p className="text-sm">{tx.issued}: {today}</p>
                  <p className="text-sm">{tx.due}: {dueDate}</p>
                  <p className="text-sm font-medium mt-1">
                    {tx.eventNameLabel}: {eventName || "_______________"}
                  </p>
                  <p className="text-sm font-medium mt-1">
                    {tx.eventDateLabel}: <span ref={eventDateHeaderRef}>{eventDateDisplay || "_______________"}</span>
                  </p>
                </div>
              </div>
              <div className="text-right text-sm">
                <p className="font-bold text-base">Luxury Chocolate SIA</p>
                <p>{tx.vatReg} LV40103921954</p>
                <p>{tx.legalAddress}: Vircavas iela 9-8, Rīga, LV-1083</p>
                <p>{tx.actualAddress}: Kandavas iela 29a-85, Rīga, LV-1083</p>
                <p>{undetectable("info@luxurychocolate.lv · +371 26 177 853")}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
              <div>
                <p className="font-bold mb-1 text-xs uppercase text-gray-500">{tx.seller}</p>
                <p className="font-medium">Luxury Chocolate SIA</p>
                <p>{tx.legalAddress}: Vircavas iela 9-8, Rīga, LV-1083</p>
                <p>{tx.actualAddress}: Kandavas iela 29a-85, Rīga, LV-1083</p>
                <p>{tx.vatReg} LV40103921954</p>
                <p>{tx.boardMember}: Ilze Eisaka</p>
              </div>

              <div>
                <p className="font-bold mb-1 text-xs uppercase text-gray-500">{tx.buyer}</p>
                <p className="font-medium">{buyerCompany || "—"}</p>
                {buyerRegNr && <p>{tx.regNo} {buyerRegNr}</p>}
                {buyerVat && (
                  <p>
                    {tx.vatReg}: {buyerVat}
                    {viesStatus === "checking" && (
                      <span className="ml-2 text-xs text-gray-500">· {tx.viesChecking}</span>
                    )}
                    {viesStatus === "done" && viesResult && (
                      viesResult.valid ? (
                        <span className="ml-2 text-xs font-medium text-green-700">· ✓ {tx.viesValid}</span>
                      ) : (
                        <span className="ml-2 text-xs font-medium text-red-700">· ✗ {tx.viesInvalid}</span>
                      )
                    )}
                  </p>
                )}
                {viesStatus === "done" && viesResult?.valid && (viesResult.name || viesResult.address) && (
                  <p className="text-xs text-gray-500">
                    {viesResult.name}{viesResult.name && viesResult.address ? " · " : ""}{viesResult.address?.replace(/\n/g, ", ")}
                  </p>
                )}
                {viesStatus === "done" && viesResult && (
                  <p className="text-[10px] text-gray-400 italic">{tx.viesSource}</p>
                )}
                {buyerAddress && <p>{buyerAddress}</p>}
                {buyerContact && <p>{tx.contactPerson}: {buyerContact}</p>}
                {buyerEmail && <p>{undetectable(buyerEmail)}</p>}
                {buyerPhone && <p>{undetectable(buyerPhone)}</p>}
                {deliveryAddress && <p className="mt-1"><span className="font-medium">{tx.deliveryAddressLabel}:</span> {deliveryAddress}</p>}
                <p><span className="font-medium">{tx.eventNameLabel}:</span> {eventName || "_______________"}</p>
                <p><span className="font-medium">{tx.eventDateLabel}:</span> <span ref={eventDateBuyerRef}>{eventDateDisplay || "_______________"}</span></p>
              </div>
            </div>

            <table className="w-full text-sm border-collapse table-fixed">
              <colgroup>
                <col />
                <col className="w-20" />
                <col className="w-32" />
                <col className="w-32" />
              </colgroup>
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="text-left py-2 pr-4">{tx.itemName}</th>
                  <th className="text-right py-2 px-3 tabular-nums">{tx.quantity}</th>
                  <th className="text-right py-2 px-3 tabular-nums whitespace-nowrap">{tx.price}</th>
                  <th className="text-right py-2 pl-3 tabular-nums whitespace-nowrap">{tx.sum}</th>
                </tr>
              </thead>
              <tbody>
                {validItems.map((i) => {
                  const logos = (i.logos && i.logos.length > 0)
                    ? i.logos
                    : (i.logo_url ? [{ url: i.logo_url, filename: i.logo_filename ?? "", quantity: i.quantity }] : []);
                  return (
                    <tr key={i.id} className="border-b border-gray-200">
                      <td className="py-2 pr-4 align-top">
                        {localizeProductName(pickI18n(i.product!.name_i18n, lang, i.product!.name), lang, tx)}
                        {i.product!.weight_grams ? (
                          <div className="text-xs text-gray-500 mt-1">
                            {tx.weightPerPiece}: {fmtKg(i.product!.weight_grams)} · {tx.totalWeight}: {fmtKg(i.product!.weight_grams * i.quantity)}
                          </div>
                        ) : null}
                        {logos.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {logos.length === 1
                              ? `${tx.withYourLogo}${logos[0].filename ? `: ${logos[0].filename}` : ""}`
                              : `${tx.withLogos(logos.length)}: ${logos.map((l) => l.filename || "—").join(", ")}`}
                          </div>
                        )}
                      </td>
                      <td className="text-right py-2 px-3 align-top tabular-nums whitespace-nowrap">{i.quantity}</td>
                      <td className="text-right py-2 px-3 align-top tabular-nums whitespace-nowrap">{fmt(isReverseCharge ? Math.round(i.product!.price_cents / (1 + vatRate)) : i.product!.price_cents, currency, lang)}</td>
                      <td className="text-right py-2 pl-3 align-top tabular-nums whitespace-nowrap">{fmt(isReverseCharge ? Math.round(i.product!.price_cents * i.quantity / (1 + vatRate)) : i.product!.price_cents * i.quantity, currency, lang)}</td>
                    </tr>
                  );
                })}
                {shipping.cents > 0 && (
                  <tr className="border-b border-gray-200">
                    <td className="py-2 pr-4 align-top">{tx.shipping}: {shippingLabel}</td>
                    <td className="text-right py-2 px-3 align-top tabular-nums whitespace-nowrap">1</td>
                    <td className="text-right py-2 px-3 align-top tabular-nums whitespace-nowrap">{fmt(isReverseCharge ? Math.round(shipping.cents / (1 + vatRate)) : shipping.cents, currency, lang)}</td>
                    <td className="text-right py-2 pl-3 align-top tabular-nums whitespace-nowrap">{fmt(isReverseCharge ? Math.round(shipping.cents / (1 + vatRate)) : shipping.cents, currency, lang)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="flex justify-end mt-6">
              <div className="w-80 text-sm">
                {agencyDiscountCents > 0 && (
                  <div className="flex justify-between py-1 text-green-700">
                    <span>{tx.agencyDiscount} ({agencyPctClamped}%):</span>
                    <span>−{fmt(agencyDiscountCents, currency, lang)}</span>
                  </div>
                )}
                <div className="flex justify-between py-1"><span>{tx.subtotalExVat}:</span><span>{fmt(totalExVat, currency, lang)}</span></div>
                <div className="flex justify-between py-1">
                  <span>{isReverseCharge ? tx.vatReverse : tx.vat}:</span>
                  <span>{fmt(vatAmount, currency, lang)}</span>
                </div>

                {halfMode !== "none" ? (
                  <>
                    <div className="flex justify-between py-1 border-t border-gray-400 mt-1">
                      <span>{lang === "ru" ? "Сумма заказа" : lang === "et" ? "Tellimuse summa" : lang === "lv" ? "Pasūtījuma summa" : "Order total"}:</span><span>{fmt(total, currency, lang)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t-2 border-black font-bold text-base">
                      <span>{halfDue(halfMode)}:</span><span>{fmt(Math.round(total / 2), currency, lang)}</span>
                    </div>
                    <div className="flex justify-between py-1 text-gray-700">
                      <span>{halfOther(halfMode)}:</span><span>{fmt(total - Math.round(total / 2), currency, lang)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between py-2 border-t-2 border-black font-bold text-base mt-1">
                    <span>{tx.totalPayable}:</span><span>{fmt(total, currency, lang)}</span>
                  </div>
                )}

                {totalWeightGrams > 0 && (
                  <div className="flex justify-between py-1 text-sm text-gray-700">
                    <span>{tx.totalWeight}:</span><span className="tabular-nums">{fmtKg(totalWeightGrams)}</span>
                  </div>
                )}
                {isReverseCharge && (
                  <p className="mt-2 text-xs italic text-gray-600">{tx.reverseNote}</p>
                )}
              </div>
            </div>

            <div className="mt-8 text-xs text-gray-600 border-t border-gray-200 pt-4">
              <p className="font-medium mb-1">{tx.bankTransfer}:</p>
              <p>{tx.recipient}: Luxury Chocolate SIA</p>
              <p>{tx.companyRegNo}: LV40103921954</p>
              <p>{tx.bank}: AS Citadele banka · SWIFT: PARXLV22</p>
              <p>{tx.account}: LV88PARX0032054790002</p>
              <p className="mt-3">{undetectable(tx.productionAfterPayment)}</p>
              <p className="mt-3">{tx.productionTerms}</p>
              <p className="mt-3 italic">{tx.proformaNote}</p>
            </div>
          </div>
        )}

        {validItems.length > 0 && (
          <div className="no-print mt-8 flex flex-wrap gap-3 justify-end">
            {isAdmin && (<>
            <button
              onClick={() => setHalfMode((m) => (m === "prepay" ? "none" : "prepay"))}
              className={`flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium ${halfMode === "prepay" ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`}
            >
              {halfMode === "prepay" ? "✓ " : ""}{halfBtn("prepay")}
            </button>
            <button
              onClick={() => setHalfMode((m) => (m === "postpay" ? "none" : "postpay"))}
              className={`flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium ${halfMode === "postpay" ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`}
            >
              {halfMode === "postpay" ? "✓ " : ""}{halfBtn("postpay")}
            </button>
            </>)}

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-5 py-3 text-sm font-medium hover:bg-muted"
            >
              <Printer className="w-4 h-4" /> {tx.print}
            </button>
            <button
              onClick={handleSavePdf}
              disabled={savingPdf}
              className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-5 py-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {savingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {tx.saveInvoice}
            </button>
            <button
              onClick={() => handleConfirm("visualization")}
              disabled={confirming}
              className="flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-5 py-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {confirming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
              {tx.viewVisualization}
            </button>
            <button
              onClick={() => handleConfirm()}
              disabled={confirming}
              className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 text-foreground px-5 py-3 text-sm font-medium hover:bg-primary/20 disabled:opacity-50"
            >
              {confirming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {tx.confirmOrder}
            </button>
            <button
              onClick={handlePay}
              disabled={paying}
              className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:brightness-110 disabled:opacity-50"
            >
              {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              {tx.payInvoice}
            </button>
          </div>
        )}
      </main>
      <div className="no-print"><FooterSection /></div>
    </div>
  );
};

export default Rekins;
