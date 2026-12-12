// Shared UI string translations (header buttons, shop page, newsletter)
import { expandLangs } from "./expandLangs";
import type { Lang } from "./types";

export interface UIStrings {
  signIn: string;
  myAccount: string;
  admin: string;
  cart: string;
  subscribe: string;
  email: string;
  thanks: string;
  affiliate: string;
  hasPartnerCode: string;
  partnerCode: string;
  partnerCodePlaceholder: string;
  apply: string;
  invalidCode: string;
  removeCode: string;
  // Shop page
  catalog: string;
  shopTitle: string;
  productsCount: (n: number) => string;
  shopTagline: string;
  searchProducts: string;
  categories: string;
  allProducts: string;
  nothingFound: string;
  loadingIn: (s: number) => string;
  tryAnother: string;
  byCategory: string;
  newest: string;
  priceAsc: string;
  priceDesc: string;
  name: string;
  noImage: string;
  prevPage: string;
  nextPage: string;
  addToCart: string;
  addingToCart: string;
  uploadLogoOrCustom: string;
  backToShop: string;
  inStock: string;
  madeToOrder: string;
  preparationDays: (n: number) => string;
  deliveryDays: (n: number) => string;
  vatIncluded: string;
  description: string;
  addedToCart: string;
  errorTitle: string;
  addToCartError: string;
  // Cart page
  continueShopping: string;
  yourCart: string;
  cartEmpty: string;
  goToShop: string;
  orderSummary: string;
  shipping: string;
  free: string;
  subtotalLine: (n: number) => string;
  partnerDiscount: string;
  agencyDiscount: string;
  agencyDiscountApply: string;
  total: string;
  belowPaymentMin: string;
  paymentUnavailable: string;
  paymentMinDesc: string;
  checkoutInvoice: string;
  invoicePdfNote: string;
  skipInvoice: string;
  remove: string;
  shipPickup: string;
  shipVenipakPakomats: string;
  shipCourierRiga: string;
  shipVenipakLv: string;
  shipVenipakBaltic: string;
  shipVenipakScandi: string;
  shipVenipakEu: string;
  shipVenipakWorld: string;
  weightPerPiece: string;
  totalWeight: string;
  weight: string;
}


const en: UIStrings = {
  signIn: "Sign in",
  myAccount: "My account",
  admin: "Admin",
  cart: "Cart",
  subscribe: "Subscribe",
  email: "Email",
  thanks: "Thanks!",
  affiliate: "Affiliate",
  hasPartnerCode: "Have a partner code?",
  partnerCode: "Partner code",
  partnerCodePlaceholder: "PARTNER CODE",
  apply: "Apply",
  invalidCode: "Invalid code",
  removeCode: "Remove code",
  catalog: "Catalog",
  shopTitle: "Chocolate shop",
  productsCount: (n) => `${n} products`,
  shopTagline: "free sketch within 24h. Production and delivery by agreement. For very urgent orders, production and delivery may also be possible within one day — please confirm availability with us.",
  searchProducts: "Search products...",
  categories: "Categories",
  allProducts: "All products",
  nothingFound: "Nothing found",
  loadingIn: (s) => `Products will appear in ~${s} s`,
  tryAnother: "Try another category or search term.",
  byCategory: "By category",
  newest: "Newest",
  priceAsc: "Price ↑",
  priceDesc: "Price ↓",
  name: "Name",
  noImage: "No image",
  prevPage: "Previous page",
  nextPage: "Next page",
  addToCart: "Add to cart",
  addingToCart: "Adding...",
  uploadLogoOrCustom: "Upload logo / custom order",
  backToShop: "Back to shop",
  inStock: "In stock",
  madeToOrder: "Made to order",
  preparationDays: (_n) => "preparation by agreement",
  deliveryDays: (_n) => "delivery by agreement",
  vatIncluded: "VAT included",
  description: "Description",
  addedToCart: "Added to cart",
  errorTitle: "Error",
  addToCartError: "Could not add to cart.",
  continueShopping: "Continue shopping",
  yourCart: "Your cart",
  cartEmpty: "Your cart is empty",
  goToShop: "Go to shop",
  orderSummary: "Order summary",
  shipping: "Shipping",
  free: "Free",
  subtotalLine: (n) => `Subtotal (${n} items)`,
  partnerDiscount: "Partner discount",
  agencyDiscount: "Agency discount",
  agencyDiscountApply: "Apply agency discount",
  total: "Total",
  belowPaymentMin: "Card payment minimum is €0.50. Add more items or choose shipping.",
  paymentUnavailable: "Payment not available",
  paymentMinDesc: "Card payment minimum is €0.50.",
  checkoutInvoice: "View invoice and pay",
  invoicePdfNote: "Before payment an invoice will be shown that you can save as PDF or print.",
  skipInvoice: "Skip invoice and go directly to payment",
  remove: "Remove",
  shipPickup: "Pick up on site — Kandavas iela 29A, Riga",
  shipVenipakPakomats: "Venipak parcel locker",
  shipCourierRiga: "Delivery in Riga",
  shipVenipakLv: "Venipak Latvia",
  shipVenipakBaltic: "Venipak Baltics",
  shipVenipakScandi: "Venipak Scandinavia",
  shipVenipakEu: "Venipak Europe",
  shipVenipakWorld: "Venipak Worldwide",
  weightPerPiece: "Weight per piece",
  totalWeight: "Total weight",
  weight: "Weight",
};


export const uiStrings: Record<Lang, UIStrings> = expandLangs<UIStrings>({
  en,
  lv: {
    signIn: "Pieslēgties", myAccount: "Mans konts", admin: "Admin panelis", cart: "Grozs", subscribe: "Pierakstīties",
    email: "E-pasts", thanks: "Paldies!", affiliate: "Partneru programma",
    hasPartnerCode: "Ir partnera kods?", partnerCode: "Partnera kods",
    partnerCodePlaceholder: "PARTNERA KODS", apply: "Pielietot",
    invalidCode: "Nederīgs kods", removeCode: "Noņemt kodu",
    catalog: "Katalogs", shopTitle: "Šokolādes veikals",
    productsCount: (n) => `${n} produkti`,
    shopTagline: "bezmaksas skice 24h laikā. Izgatavošana un piegāde pēc vienošanās. Ļoti steidzamiem pasūtījumiem iespējama arī izgatavošana un piegāde vienas dienas laikā — lūdzu, saskaņojiet iespēju ar mums.",
    searchProducts: "Meklēt produktus...", categories: "Kategorijas",
    allProducts: "Visi produkti", nothingFound: "Nekas netika atrasts",
    loadingIn: (s) => `Produkti parādīsies aptuveni pēc ${s} s`,
    tryAnother: "Mēģiniet citu kategoriju vai meklēšanas vārdu.",
    byCategory: "Pēc kategorijas", newest: "Jaunākie",
    priceAsc: "Cena ↑", priceDesc: "Cena ↓", name: "Nosaukums",
    noImage: "Bez attēla", prevPage: "Iepriekšējā lapa", nextPage: "Nākamā lapa",
    addToCart: "Pievienot grozam", addingToCart: "Pievieno...",
    uploadLogoOrCustom: "Augšupielādēt logo / individuāls pasūtījums",
    backToShop: "Atpakaļ uz veikalu", inStock: "Pieejams", madeToOrder: "Izgatavojam pēc pasūtījuma",
    preparationDays: (_n) => "sagatavošana pēc vienošanās",
    deliveryDays: (_n) => "piegāde pēc vienošanās",
    vatIncluded: "ar PVN", description: "Apraksts",
    addedToCart: "Pievienots grozam", errorTitle: "Kļūda",
    addToCartError: "Neizdevās pievienot grozam.",
    continueShopping: "Turpināt iepirkties",
    yourCart: "Tavs grozs",
    cartEmpty: "Grozs ir tukšs",
    goToShop: "Doties uz veikalu",
    orderSummary: "Pasūtījuma kopsavilkums",
    shipping: "Piegāde",
    free: "Bezmaksas",
    subtotalLine: (n) => `Starpsumma (${n} preces)`,
    partnerDiscount: "Partnera atlaide",
    agencyDiscount: "Aģentūras atlaide",
    agencyDiscountApply: "Pielietot aģentūras atlaidi",
    total: "Kopā",
    belowPaymentMin: "Kartes maksājuma minimums ir €0.50. Pievieno vēl preces vai izvēlies piegādi.",
    paymentUnavailable: "Maksājums nav pieejams",
    paymentMinDesc: "Kartes maksājuma minimums ir €0.50.",
    checkoutInvoice: "Apskatīt rēķinu un apmaksāt",
    invoicePdfNote: "Pirms apmaksas tiks parādīts rēķins, ko vari saglabāt PDF formātā vai izdrukāt.",
    skipInvoice: "Izlaist rēķinu un doties tieši uz apmaksu",
    remove: "Noņemt",
    shipPickup: "Izņemt uz vietas — Kandavas iela 29A, Rīga",
    shipVenipakPakomats: "Venipak pakomāts",
    shipCourierRiga: "Piegāde Rīgā",
    shipVenipakLv: "Venipak Latvija",
    shipVenipakBaltic: "Venipak Baltija",
    shipVenipakScandi: "Venipak Skandināvija",
    shipVenipakEu: "Venipak Eiropa",
    shipVenipakWorld: "Venipak Pasaule",
    weightPerPiece: "Svars/gab.",
    totalWeight: "Kopējais svars",
    weight: "Svars",
  },

  ru: {
    signIn: "Войти", myAccount: "Мой аккаунт", admin: "Админ-панель", cart: "Корзина", subscribe: "Подписаться",
    email: "Эл. почта", thanks: "Спасибо!", affiliate: "Партнёрская программа",
    hasPartnerCode: "Есть партнёрский код?", partnerCode: "Партнёрский код",
    partnerCodePlaceholder: "ПАРТНЁРСКИЙ КОД", apply: "Применить",
    invalidCode: "Недействительный код", removeCode: "Удалить код",
    catalog: "Каталог", shopTitle: "Шоколадный магазин",
    productsCount: (n) => `${n} товаров`,
    shopTagline: "бесплатный эскиз за 24 часа. Изготовление и доставка по согласованию. Для очень срочных заказов возможны изготовление и доставка за один день — пожалуйста, согласуйте возможность с нами.",
    searchProducts: "Поиск товаров...", categories: "Категории",
    allProducts: "Все товары", nothingFound: "Ничего не найдено",
    loadingIn: (s) => `Товары появятся примерно через ${s} с`,
    tryAnother: "Попробуйте другую категорию или поисковое слово.",
    byCategory: "По категориям", newest: "Новинки",
    priceAsc: "Цена ↑", priceDesc: "Цена ↓", name: "Название",
    noImage: "Нет изображения", prevPage: "Предыдущая страница", nextPage: "Следующая страница",
    addToCart: "Добавить в корзину", addingToCart: "Добавляем...",
    uploadLogoOrCustom: "Загрузить логотип / индивидуальный заказ",
    backToShop: "Назад в магазин", inStock: "В наличии", madeToOrder: "Изготавливается под заказ",
    preparationDays: (_n) => "подготовка по согласованию",
    deliveryDays: (_n) => "доставка по согласованию",
    vatIncluded: "с НДС", description: "Описание",
    addedToCart: "Добавлено в корзину", errorTitle: "Ошибка",
    addToCartError: "Не удалось добавить в корзину.",
    continueShopping: "Продолжить покупки",
    yourCart: "Ваша корзина",
    cartEmpty: "Корзина пуста",
    goToShop: "Перейти в магазин",
    orderSummary: "Сводка заказа",
    shipping: "Доставка",
    free: "Бесплатно",
    subtotalLine: (n) => `Подытог (${n} товаров)`,
    partnerDiscount: "Партнёрская скидка",
    agencyDiscount: "Агентская скидка",
    agencyDiscountApply: "Применить агентскую скидку",
    total: "Итого",
    belowPaymentMin: "Минимум для оплаты картой — €0.50. Добавьте товары или выберите доставку.",
    paymentUnavailable: "Оплата недоступна",
    paymentMinDesc: "Минимум для оплаты картой — €0.50.",
    checkoutInvoice: "Посмотреть счёт и оплатить",
    invoicePdfNote: "Перед оплатой будет показан счёт, который можно сохранить как PDF или распечатать.",
    skipInvoice: "Пропустить счёт и перейти к оплате",
    remove: "Удалить",
    shipPickup: "Самовывоз — Kandavas iela 29A, Рига",
    shipVenipakPakomats: "Постамат Venipak",
    shipCourierRiga: "Доставка по Риге",
    shipVenipakLv: "Venipak Латвия",
    shipVenipakBaltic: "Venipak Балтия",
    shipVenipakScandi: "Venipak Скандинавия",
    shipVenipakEu: "Venipak Европа",
    shipVenipakWorld: "Venipak по всему миру",
    weightPerPiece: "Вес/шт.",
    totalWeight: "Общий вес",
    weight: "Вес",
  },


  et: {
    signIn: "Logi sisse", myAccount: "Minu konto", admin: "Adminpaneel", cart: "Ostukorv", subscribe: "Telli",
    email: "E-post", thanks: "Aitäh!", affiliate: "Partnerprogramm",
    hasPartnerCode: "Kas teil on partnerikood?", partnerCode: "Partnerikood",
    partnerCodePlaceholder: "PARTNERIKOOD", apply: "Rakenda",
    invalidCode: "Vigane kood", removeCode: "Eemalda kood",
    catalog: "Kataloog", shopTitle: "Šokolaadipood",
    productsCount: (n) => `${n} toodet`,
    shopTagline: "tasuta visand 24h jooksul. Valmistamine ja tarne kokkuleppel. Väga kiireloomuliste tellimuste puhul on võimalik ka valmistamine ja tarne ühe päeva jooksul — palun kinnitage võimalus meiega.",
    searchProducts: "Otsi tooteid...", categories: "Kategooriad",
    allProducts: "Kõik tooted", nothingFound: "Midagi ei leitud",
    loadingIn: (s) => `Tooted ilmuvad umbes ${s} s pärast`,
    tryAnother: "Proovi teist kategooriat või otsisõna.",
    byCategory: "Kategooria järgi", newest: "Uusimad",
    priceAsc: "Hind ↑", priceDesc: "Hind ↓", name: "Nimi",
    noImage: "Pilt puudub", prevPage: "Eelmine leht", nextPage: "Järgmine leht",
    addToCart: "Lisa ostukorvi", addingToCart: "Lisamine...",
    uploadLogoOrCustom: "Laadi üles logo / eritellimus",
    backToShop: "Tagasi poodi", inStock: "Saadaval", madeToOrder: "Valmistame tellimuse järgi",
    preparationDays: (_n) => "valmistamine kokkuleppel",
    deliveryDays: (_n) => "tarne kokkuleppel",
    vatIncluded: "käibemaksuga", description: "Kirjeldus",
    addedToCart: "Lisatud ostukorvi", errorTitle: "Viga",
    addToCartError: "Ostukorvi lisamine ebaõnnestus.",
    continueShopping: "Jätka ostlemist",
    yourCart: "Sinu ostukorv",
    cartEmpty: "Ostukorv on tühi",
    goToShop: "Mine poodi",
    orderSummary: "Tellimuse kokkuvõte",
    shipping: "Tarne",
    free: "Tasuta",
    subtotalLine: (n) => `Vahesumma (${n} toodet)`,
    partnerDiscount: "Partneri allahindlus",
    agencyDiscount: "Agentuuri allahindlus",
    agencyDiscountApply: "Rakenda agentuuri allahindlus",
    total: "Kokku",
    belowPaymentMin: "Kaardimakse miinimum on €0.50. Lisa rohkem tooteid või vali tarne.",
    paymentUnavailable: "Makse pole saadaval",
    paymentMinDesc: "Kaardimakse miinimum on €0.50.",
    checkoutInvoice: "Vaata arvet ja maksa",
    invoicePdfNote: "Enne makset näidatakse arve, mille saad salvestada PDF-ina või välja printida.",
    skipInvoice: "Jäta arve vahele ja mine otse maksma",
    remove: "Eemalda",
    shipPickup: "Tule ise järele — Kandavas iela 29A, Riia",
    shipVenipakPakomats: "Venipak pakiautomaat",
    shipCourierRiga: "Tarne Riias",
    shipVenipakLv: "Venipak Läti",
    shipVenipakBaltic: "Venipak Baltikum",
    shipVenipakScandi: "Venipak Skandinaavia",
    shipVenipakEu: "Venipak Euroopa",
    shipVenipakWorld: "Venipak kogu maailm",
    weightPerPiece: "Kaal/tk",
    totalWeight: "Kogukaal",
    weight: "Kaal",
  },
  lt: { ...en, signIn: "Prisijungti", myAccount: "Mano paskyra", cart: "Krepšelis", subscribe: "Užsiprenumeruoti", email: "El. paštas", thanks: "Ačiū!", affiliate: "Partnerių programa", catalog: "Katalogas", shopTitle: "Šokolado parduotuvė", productsCount: (n)=>`${n} prekės`, shopTagline: "nemokamas eskizas per 24h. Gamyba ir pristatymas pagal susitarimą. Labai skubiems užsakymams galima pagaminti ir pristatyti per vieną dieną — galimybę suderinkite su mumis.", searchProducts: "Ieškoti prekių...", categories: "Kategorijos", allProducts: "Visos prekės", nothingFound: "Nieko nerasta", tryAnother: "Pabandykite kitą kategoriją ar paieškos žodį.", byCategory: "Pagal kategoriją", newest: "Naujausi", name: "Pavadinimas", noImage: "Nėra nuotraukos", prevPage: "Ankstesnis", nextPage: "Kitas" },
  de: { ...en, signIn: "Anmelden", myAccount: "Mein Konto", cart: "Warenkorb", subscribe: "Abonnieren", email: "E-Mail", thanks: "Danke!", affiliate: "Partnerprogramm", catalog: "Katalog", shopTitle: "Schokoladen-Shop", productsCount: (n)=>`${n} Produkte`, shopTagline: "kostenlose Skizze in 24h. Produktion und Lieferung nach Vereinbarung. Bei sehr dringenden Bestellungen sind Produktion und Lieferung möglicherweise auch innerhalb eines Tages möglich — bitte stimmen Sie dies mit uns ab.", searchProducts: "Produkte suchen...", categories: "Kategorien", allProducts: "Alle Produkte", nothingFound: "Nichts gefunden", tryAnother: "Versuchen Sie eine andere Kategorie oder Suchbegriff.", byCategory: "Nach Kategorie", newest: "Neueste", name: "Name", noImage: "Kein Bild", prevPage: "Vorherige Seite", nextPage: "Nächste Seite" },
  fr: { ...en, signIn: "Se connecter", myAccount: "Mon compte", cart: "Panier", subscribe: "S'abonner", email: "E-mail", thanks: "Merci !", affiliate: "Programme d'affiliation", catalog: "Catalogue", shopTitle: "Boutique de chocolats", productsCount: (n)=>`${n} produits`, shopTagline: "esquisse gratuite sous 24h. Production et livraison sur accord. Pour les commandes très urgentes, la production et la livraison peuvent aussi être possibles en une journée — veuillez confirmer cette possibilité avec nous.", searchProducts: "Rechercher des produits...", categories: "Catégories", allProducts: "Tous les produits", nothingFound: "Aucun résultat", tryAnother: "Essayez une autre catégorie ou recherche.", byCategory: "Par catégorie", newest: "Nouveautés", name: "Nom", noImage: "Pas d'image", prevPage: "Précédent", nextPage: "Suivant" },
  it: { ...en, signIn: "Accedi", myAccount: "Il mio account", cart: "Carrello", subscribe: "Iscriviti", email: "E-mail", thanks: "Grazie!", affiliate: "Programma affiliati", catalog: "Catalogo", shopTitle: "Negozio di cioccolato", productsCount: (n)=>`${n} prodotti`, shopTagline: "bozza gratuita in 24h. Produzione e consegna da concordare. Per ordini molto urgenti, produzione e consegna possono essere possibili anche in un giorno — confermate la disponibilità con noi.", searchProducts: "Cerca prodotti...", categories: "Categorie", allProducts: "Tutti i prodotti", nothingFound: "Nessun risultato", tryAnother: "Prova un'altra categoria o termine di ricerca.", byCategory: "Per categoria", newest: "Più recenti", name: "Nome", noImage: "Nessuna immagine", prevPage: "Precedente", nextPage: "Successivo" },
  es: { ...en, signIn: "Iniciar sesión", myAccount: "Mi cuenta", cart: "Carrito", subscribe: "Suscribirse", email: "Correo", thanks: "¡Gracias!", affiliate: "Programa de afiliados", catalog: "Catálogo", shopTitle: "Tienda de chocolate", productsCount: (n)=>`${n} productos`, shopTagline: "boceto gratis en 24h. Producción y entrega por acuerdo. Para pedidos muy urgentes, también puede ser posible producir y entregar en un día — confirme la disponibilidad con nosotros.", searchProducts: "Buscar productos...", categories: "Categorías", allProducts: "Todos los productos", nothingFound: "Sin resultados", tryAnother: "Prueba otra categoría o búsqueda.", byCategory: "Por categoría", newest: "Más recientes", name: "Nombre", noImage: "Sin imagen", prevPage: "Anterior", nextPage: "Siguiente" },
  sv: { ...en, signIn: "Logga in", cart: "Kundvagn", subscribe: "Prenumerera" },
  no: { ...en, signIn: "Logg inn", cart: "Handlekurv", subscribe: "Abonner" },
  fi: { ...en, signIn: "Kirjaudu", cart: "Ostoskori", subscribe: "Tilaa" },
  da: { ...en, signIn: "Log ind", cart: "Kurv", subscribe: "Abonner" },
  nl: { ...en, signIn: "Inloggen", cart: "Winkelwagen", subscribe: "Abonneren" },
  pl: { ...en, signIn: "Zaloguj", cart: "Koszyk", subscribe: "Subskrybuj" },
  cs: { ...en, signIn: "Přihlásit", cart: "Košík", subscribe: "Odebírat" },
  pt: { ...en, signIn: "Entrar", cart: "Carrinho", subscribe: "Assinar" },
  el: { ...en, signIn: "Σύνδεση", cart: "Καλάθι", subscribe: "Εγγραφή" },
  tr: { ...en, signIn: "Giriş", cart: "Sepet", subscribe: "Abone ol" },
  hu: { ...en, signIn: "Belépés", cart: "Kosár", subscribe: "Feliratkozás" },
  ro: { ...en, signIn: "Conectare", cart: "Coș", subscribe: "Abonare" },
  bg: { ...en, signIn: "Вход", cart: "Кошница", subscribe: "Абонирай се" },
  hr: { ...en, signIn: "Prijava", cart: "Košarica", subscribe: "Pretplati se" },
  sk: { ...en, signIn: "Prihlásiť", cart: "Košík", subscribe: "Odoberať" },
  sl: { ...en, signIn: "Prijava", cart: "Košarica", subscribe: "Naroči" },
  uk: { ...en, signIn: "Увійти", cart: "Кошик", subscribe: "Підписатися" },
  sr: { ...en, signIn: "Пријава", cart: "Корпа", subscribe: "Претплата" },
  bs: { ...en, signIn: "Prijava", cart: "Korpa", subscribe: "Pretplata" },
  mk: { ...en, signIn: "Најава", cart: "Корпа", subscribe: "Претплата" },
  sq: { ...en, signIn: "Hyr", cart: "Shporta", subscribe: "Abonohu" },
  is: { ...en, signIn: "Innskráning", cart: "Karfa", subscribe: "Áskrift" },
  ar: { ...en, signIn: "تسجيل الدخول", myAccount: "حسابي", cart: "السلة", subscribe: "اشترك", email: "البريد الإلكتروني", thanks: "شكراً!", affiliate: "برنامج الشراكة" },
});

export function tUI(lang: string): UIStrings {
  return (uiStrings as Record<string, UIStrings>)[lang] ?? uiStrings.en;
}
