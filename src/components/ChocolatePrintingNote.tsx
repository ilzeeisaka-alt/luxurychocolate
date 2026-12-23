import { chocolatePrintingCopy } from '@/i18n/chocolatePrinting';
import type { Lang } from '@/i18n/types';

export default function ChocolatePrintingNote({ lang }: { lang: string }) {
  const text = chocolatePrintingCopy[lang as Lang] ?? chocolatePrintingCopy.en;
  return <section aria-label={text.title} className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4">
    <h2 className="mb-2 text-sm font-medium text-foreground">{text.title}</h2>
    <p className="text-sm leading-relaxed text-muted-foreground">{text.white}</p>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text.dark}</p>
  </section>;
}