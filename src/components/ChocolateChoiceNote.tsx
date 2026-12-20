import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { chocolateChoiceExtraCopy } from '@/i18n/chocolateChoiceNote';
import { DARK_CHOCOLATE_SLUG } from '../../supabase/functions/ai-chat/chocolate-choice';

const copy: Record<string, { title: string; body: string; link: string; note: string }> = {
  lv: { title: 'Cena atkarīga no šokolādes izvēles', body: 'Izvēloties tumšo šokolādi baltās vietā, izstrādājumu cenai papildus pieskaita šokolādes izvēles maksu vienreiz par pasūtījumu, nevis par katru gabalu. Tā ir atsevišķa no sagatavošanas ražošanai un piegādes; to pieskaita arī atkārtotam pasūtījumam.', link: 'Tumšās šokolādes izvēle apdrukai', note: 'Norādiet, vai vēlaties balto vai tumšo šokolādi, lai tāmē iekļautu visas attiecināmās izmaksas.' },
  en: { title: 'Price depends on the chocolate choice', body: 'Choosing dark chocolate instead of white adds a chocolate-choice charge once per order, not per piece. This is separate from production preparation and delivery and also applies to repeat orders.', link: 'Dark chocolate choice for printing', note: 'Tell us whether you want white or dark chocolate so the estimate includes all applicable costs.' },
  ru: { title: 'Цена зависит от выбора шоколада', body: 'При выборе тёмного шоколада вместо белого к цене изделий добавляется плата за выбор шоколада один раз за заказ, а не за каждую штуку. Она начисляется отдельно от подготовки производства и доставки, в том числе при повторном заказе.', link: 'Выбор тёмного шоколада для печати', note: 'Укажите, нужен белый или тёмный шоколад, чтобы в расчёте были учтены все применимые расходы.' },
  et: { title: 'Hind sõltub šokolaadi valikust', body: 'Tumeda šokolaadi valimisel valge asemel lisandub šokolaadi valiku tasu üks kord tellimuse, mitte iga tüki kohta. See on tootmise ettevalmistusest ja tarnest eraldi ning kehtib ka kordustellimustele.', link: 'Tumeda šokolaadi valik trükkimiseks', note: 'Öelge, kas soovite valget või tumedat šokolaadi, et kalkulatsioon sisaldaks kõiki asjakohaseid kulusid.' },
};

export default function ChocolateChoiceNote({ lang }: { lang: string }) {
  const text = copy[lang] ?? chocolateChoiceExtraCopy[lang] ?? copy.en;
  const { data: fee } = useQuery({
    queryKey: ['dark-chocolate-choice-price'],
    queryFn: async () => {
      const { data, error } = await supabase.from('products').select('price_cents, currency').eq('slug', DARK_CHOCOLATE_SLUG).eq('published', true).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  return <section aria-label={text.title} className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
    <h2 className="mb-2 text-sm font-medium text-foreground">{text.title}</h2>
    <p className="text-sm leading-relaxed text-muted-foreground">{text.body}</p>
    <Link to={`/veikals/${DARK_CHOCOLATE_SLUG}${lang !== 'lv' ? `?lang=${encodeURIComponent(lang)}` : ''}`} className="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-4">{text.link}{fee ? ` — ${new Intl.NumberFormat(lang, { style: 'currency', currency: fee.currency }).format(fee.price_cents / 100)}` : ''}</Link>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{text.note}</p>
  </section>;
}