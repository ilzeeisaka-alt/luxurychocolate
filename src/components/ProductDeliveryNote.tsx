import { Truck } from 'lucide-react';
import { tUI } from '@/i18n/uiStrings';
import { SHOP_DELIVERY_RATES } from '../../supabase/functions/ai-chat/shipping';

const copy: Record<string, { title: string; note: string }> = {
  lv: { title: 'Piegādes cenas', note: 'Cenas norādītas par pasūtījumu, nevis par katru gabalu. Piegādes veidu izvēlieties grozā; maksa tiek pieskaitīta vienu reizi. Izgatavošanas un piegādes laiku saskaņojam ar Jums.' },
  en: { title: 'Delivery prices', note: 'Prices are per order, not per piece. Choose delivery in the cart; the fee is added once. Production and delivery timing is agreed with you.' },
  ru: { title: 'Стоимость доставки', note: 'Цены указаны за заказ, а не за каждую штуку. Выберите способ доставки в корзине; стоимость добавляется один раз. Срок изготовления и доставки согласуем с вами.' },
  et: { title: 'Tarnehinnad', note: 'Hinnad on tellimuse, mitte iga tüki kohta. Valige tarne ostukorvis; tasu lisatakse üks kord. Valmistamise ja tarne aja lepime teiega kokku.' },
};

export default function ProductDeliveryNote({ lang }: { lang: string }) {
  const text = copy[lang] ?? copy.en;
  const ui = tUI(lang);
  const money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });
  return (
    <section aria-label={text.title} className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground"><Truck className="h-4 w-4 shrink-0 text-primary" />{text.title}</h2>
      <ul className="space-y-2 text-sm">
        {SHOP_DELIVERY_RATES.map(rate => <li key={rate.id} className="flex items-start justify-between gap-4"><span className="text-muted-foreground">{ui[rate.labelKey]}</span><span className="shrink-0 whitespace-nowrap font-medium tabular-nums text-foreground">{money.format(rate.cents / 100)}</span></li>)}
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{text.note}</p>
    </section>
  );
}