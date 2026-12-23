import { describe, expect, it } from 'vitest';
import { showsChocolatePrinting } from '@/lib/chocolatePrinting';

describe('Chocolate printing notice eligibility', () => {
  it('includes Latvian and English chocolate categories and chocolate products in other categories', () => {
    for (const categorySlug of ['apdrukatas-kuku-sokolades', 'sokolazu-davanu-kastes', 'lc-decorative-chocolate-bars-for-cocktail-glasses', 'chocolates']) {
      expect(showsChocolatePrinting({ categorySlug })).toBe(true);
    }
    expect(showsChocolatePrinting({ categorySlug: 'davanas', name: 'Tumšā šokolāde kastītē' })).toBe(true);
  });
  it('does not label non-chocolate products or manufacturing services as directly printed chocolate', () => {
    expect(showsChocolatePrinting({ categorySlug: 'laimes-cepumi', name: 'Laimes cepums' })).toBe(false);
    expect(showsChocolatePrinting({ categorySlug: 'sokolades-razosanai' })).toBe(false);
    expect(showsChocolatePrinting({ categorySlug: 'apdrukatas-kuku-sokolades', slug: 'sagatavosana-sokolades-razosanai' })).toBe(false);
    expect(showsChocolatePrinting({ categorySlug: 'ipasu-formu-sokolades', slug: 'jaunas-formas-izveide' })).toBe(false);
  });
});