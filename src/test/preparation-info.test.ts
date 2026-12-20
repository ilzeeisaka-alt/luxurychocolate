import { describe, expect, it } from 'vitest';
import { showsPreparationInfo } from '../lib/prepFee';
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy';
describe('Preparation explanation', () => {
  it('is shown on printed chocolate categories and the preparation service, not unrelated products', () => {
    for (const categorySlug of ['apdrukatas-kuku-sokolades', 'personalizeta-reklamas-sokolade', 'sokolades-papira-apdruka', 'korporativu-davanu-sokolade']) expect(showsPreparationInfo({ categorySlug })).toBe(true);
    expect(showsPreparationInfo({ id: '006bc6f2-bbb0-4b9e-992f-40b195b641ed' })).toBe(true);
    expect(showsPreparationInfo({ categorySlug: 'laimes-cepumi-3-cm' })).toBe(false);
  });
  it('gives the assistant all five manufacturing steps the owner specified', () => {
    for (const step of ['starting the chocolate machine', 'melting the chocolate', 'tempering the chocolate', 'filling the moulds', 'removing the chocolates from the moulds']) expect(SYSTEM_PROMPT).toContain(step);
    expect(SYSTEM_PROMPT).toContain('do not say the technical work list is unknown');
  });
  it('keeps the one-piece preparation notice visible for other chocolate categories', () => {
    for (const categorySlug of ['ipasu-formu-sokolades', 'sokolades-oskara-statuete', 'sokolades-sirds', 'sokolazu-davanu-kastes']) expect(showsPreparationInfo({ categorySlug })).toBe(true);
    expect(showsPreparationInfo({ categorySlug: 'piparkukas' })).toBe(false);
  });
});