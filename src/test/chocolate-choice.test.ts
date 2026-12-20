import { describe, expect, it } from 'vitest';
import { showsChocolateChoice, DARK_CHOCOLATE_SLUG, chocolateChoiceChargeCents } from '../../supabase/functions/ai-chat/chocolate-choice';
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy';

describe('Chocolate choice pricing information', () => {
  it('adds the published dark fee once to a first order including preparation and delivery', () => {
    expect(100 * 76 + 30250 + 3025 + chocolateChoiceChargeCents('dark', 30250)).toBe(71125);
    expect(chocolateChoiceChargeCents('white', 30250)).toBe(0);
  });
  it('adds dark choice to a repeat order without charging preparation', () => {
    expect(250 * 61 + chocolateChoiceChargeCents('dark', 30250)).toBe(45500);
    expect(SYSTEM_PROMPT).toContain('ONCE PER ORDER, never per piece');
  });
  it('shows the choice on chocolate products, excluding paper wrappers and production services', () => {
    for (const categorySlug of ['apdrukatas-kuku-sokolades', 'personalizeta-reklamas-sokolade', 'ipasu-formu-sokolades', 'sokolades-oskara-statuete', 'korporativu-davanu-sokolade']) expect(showsChocolateChoice({ categorySlug })).toBe(true);
    expect(showsChocolateChoice({ categorySlug: 'laimes-cepumi' })).toBe(false);
    expect(showsChocolateChoice({ categorySlug: 'sokolades-papira-apdruka' })).toBe(false);
    expect(showsChocolateChoice({ categorySlug: 'apdrukatas-kuku-sokolades', slug: 'sagatavosana-sokolades-razosanai' })).toBe(false);
  });
  it('requires the published dark-choice extra separately and does not charge it for white chocolate', () => {
    expect(SYSTEM_PROMPT).toContain(DARK_CHOCOLATE_SLUG);
    expect(SYSTEM_PROMPT).toContain('For WHITE chocolate do not add the dark-choice charge');
    expect(SYSTEM_PROMPT).toContain('never waive it merely because the order is a repeat order');
    expect(SYSTEM_PROMPT).toContain('separately from products, preparation and delivery');
    expect(SYSTEM_PROMPT).toContain('label the current calculation as the white-chocolate option');
  });
});