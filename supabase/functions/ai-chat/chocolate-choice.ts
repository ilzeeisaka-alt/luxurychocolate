export const DARK_CHOCOLATE_SLUG = 'tumsas-sokolades-izvele-apdrukai-tumsas-sokolades-izvele-apdrukai-mzwlzo'

export function chocolateChoiceChargeCents(choice: 'white' | 'dark', publishedFeeCents: number): number {
  return choice === 'dark' ? publishedFeeCents : 0
}

// The choice concerns moulded chocolate, not paper wrappers or production services.
export function showsChocolateChoice(item: { slug?: string | null; categorySlug?: string | null }): boolean {
  if (item.slug?.startsWith('sagatavosana-') || item.slug?.startsWith('jaunas-formas-')) return false
  const category = item.categorySlug ?? ''
  return category.includes('sokol') && !['sokolades-papira-apdruka', 'sokolades-razosanai'].includes(category)
}