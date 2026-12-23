/** Printing guidance concerns chocolate products, not standalone manufacturing services. */
export function showsChocolatePrinting(item: { slug?: string | null; name?: string | null; categorySlug?: string | null }): boolean {
  if (/^(sagatavosana-|jaunas-formas-|tumsas-sokolades-izvele-|callebaut-)/.test(item.slug ?? '')) return false;
  if (item.categorySlug === 'sokolades-razosanai') return false;
  return /šokol|sokol|chocol/i.test(`${item.name ?? ''} ${item.categorySlug ?? ''}`);
}