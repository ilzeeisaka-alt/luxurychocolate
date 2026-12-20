import { autoT } from "./autoTranslate";
export interface ChatWidgetStrings {
  title: string;
  subtitle: string;
  placeholder: string;
  send: string;
  greeting: string;
  typing: string;
  error: string;
  open: string;
  close: string;
  attach: string;
  removeFile: string;
  fileError: string;
  filesMessage: string;
  fileHint: string;
}

const lv: ChatWidgetStrings = {
  title: "Luxury Chocolate Asistents",
  subtitle: "Atbildām uzreiz",
  placeholder: "Uzrakstiet jautājumu…",
  send: "Sūtīt",
  greeting:
    "Sveiki! Esmu Luxury Chocolate AI asistents. Jautājiet par produktiem, cenām, pasūtīšanu vai apdruku — atbildēšu uzreiz.",
  typing: "Asistents raksta…",
  error: "Neizdevās saņemt atbildi. Lūdzu, mēģiniet vēlreiz.",
  open: "Atvērt čatu",
  close: "Aizvērt čatu",
  attach: "Pievienot logo vai failus",
  removeFile: "Noņemt failu",
  fileError: "Neizdevās augšupielādēt failu. Failam jābūt no 1 baita līdz 2 GB.",
  filesMessage: "Nosūtu logo un dizaina failus.",
  fileHint: "Logo un citi faili · bez skaita ierobežojuma · līdz 2 GB katrs",
};

const en: ChatWidgetStrings = {
  title: "Luxury Chocolate Assistant",
  subtitle: "We reply instantly",
  placeholder: "Type your question…",
  send: "Send",
  greeting:
    "Hello! I'm the Luxury Chocolate AI assistant. Ask about products, prices, ordering or printing — I'll answer right away.",
  typing: "Assistant is typing…",
  error: "Could not get a reply. Please try again.",
  open: "Open chat",
  close: "Close chat",
  attach: "Attach logo or files",
  removeFile: "Remove file",
  fileError: "Could not upload file. Each file must be between 1 byte and 2 GB.",
  filesMessage: "I am sending logo and design files.",
  fileHint: "Logo and other files · no count limit · up to 2 GB each",
};

const ru: ChatWidgetStrings = {
  title: "Luxury Chocolate Ассистент",
  subtitle: "Отвечаем мгновенно",
  placeholder: "Напишите вопрос…",
  send: "Отправить",
  greeting:
    "Здравствуйте! Я AI-ассистент Luxury Chocolate. Спросите о продуктах, ценах, заказе или печати — отвечу сразу.",
  typing: "Ассистент печатает…",
  error: "Не удалось получить ответ. Попробуйте ещё раз.",
  open: "Открыть чат",
  close: "Закрыть чат",
  attach: "Прикрепить логотип или файлы",
  removeFile: "Удалить файл",
  fileError: "Не удалось загрузить файл. Размер каждого файла — от 1 байта до 2 ГБ.",
  filesMessage: "Отправляю логотип и файлы дизайна.",
  fileHint: "Логотип и другие файлы · без ограничения количества · до 2 ГБ каждый",
};

const et: ChatWidgetStrings = {
  title: "Luxury Chocolate Assistent",
  subtitle: "Vastame koheselt",
  placeholder: "Kirjutage küsimus…",
  send: "Saada",
  greeting:
    "Tere! Olen Luxury Chocolate AI-assistent. Küsige toodete, hindade, tellimise või trükkimise kohta — vastan kohe.",
  typing: "Assistent kirjutab…",
  error: "Vastust ei saanud. Palun proovige uuesti.",
  open: "Ava vestlus",
  close: "Sulge vestlus",
  attach: "Lisa logo või failid",
  removeFile: "Eemalda fail",
  fileError: "Faili üleslaadimine ebaõnnestus. Iga fail peab olema 1 bait kuni 2 GB.",
  filesMessage: "Saadan logo ja kujundusfailid.",
  fileHint: "Logo ja muud failid · arv pole piiratud · kuni 2 GB iga fail",
};

const map: Record<string, ChatWidgetStrings> = { lv, en, ru, et };

export function getChatWidgetStrings(lang: string): ChatWidgetStrings {
  return map[lang] ?? autoT(en, lang);
}
