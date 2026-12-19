import { describe, expect, it } from 'vitest'
import { catalogProduct, loadCatalogContext } from '../../supabase/functions/ai-chat/catalog'
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy'

describe('Assistant business rules', () => {
  it('uses the requested customer contact email, not the old Gmail address', () => {
    expect(SYSTEM_PROMPT).toContain('email info@luxurychocolate.lv')
    expect(SYSTEM_PROMPT).not.toContain('ilze.eisaka@gmail.com')
  })
  it('adds 302.50 EUR once on the first chocolate-printing order, separate from pieces', () => {
    expect(SYSTEM_PROMPT).toContain('FIRST chocolate-printing order')
    expect(SYSTEM_PROMPT).toContain('ONE-TIME production preparation fee of 302.50 EUR')
    expect(SYSTEM_PROMPT).toContain('Do not charge it per piece')
  })
  it('requires the customer email alongside Ilze in every contact referral', () => {
    expect(SYSTEM_PROMPT).toContain('in that SAME contact line')
    expect(SYSTEM_PROMPT).toContain('even if the email already appears elsewhere')
    expect(SYSTEM_PROMPT).toContain('Илзе Эйсака — info@luxurychocolate.lv, +371 26177853')
  })
  it('separates Belcolade varieties from all five Callebaut flavours', () => {
    expect(SYSTEM_PROMPT).toContain('Belcolade — dark, milk and white chocolate')
    expect(SYSTEM_PROMPT).toContain('Callebaut — strawberry, orange, cappuccino, honey and lime flavours')
    expect(SYSTEM_PROMPT).not.toContain('(Belcolade, Callebaut) — dark, milk, white')
    expect(SYSTEM_PROMPT).toContain('override any outdated brand descriptions')
  })
  it('points restaurant enquiries to real cake-chocolate examples without inventing exact sizes', () => {
    expect(SYSTEM_PROMPT).toContain('restaurants use them on cakes and desserts')
    expect(SYSTEM_PROMPT).toContain('a similar example, not an exact match')
    const row = catalogProduct({ slug: 'cake-chocolate', name: 'Šokolāde', name_i18n: { ru: 'Шоколад' }, price_cents: 50, currency: 'EUR' }, 'ru')
    expect(row).toEqual({ name: 'Шоколад', originalName: 'Šokolāde', url: 'https://luxurychocolate.lv/veikals/cake-chocolate?lang=ru', price: '0.50', currency: 'EUR' })
  })
  it('continues loading the category after a short API page', async () => {
    const rows = [0, 1].map(i => ({ slug: `cake-${i}`, name: 'Cake', name_i18n: {}, price_cents: 50, currency: 'EUR' }))
    const offsets: number[] = []
    const query = { select: () => query, eq: () => query, order: () => query,
      maybeSingle: async () => ({ data: { id: 'cake-category' }, error: null }),
      range: async (offset: number) => { offsets.push(offset); return { data: rows.slice(offset, offset + 1), error: null } },
      limit: async () => ({ data: [], error: null }),
    }
    const client = { from: () => query } as unknown as Parameters<typeof loadCatalogContext>[0]
    const context = await loadCatalogContext(client, 'ru')
    expect(offsets).toEqual([0, 1, 2])
    expect(context).toContain('/cake-1?lang=ru')
  })
})