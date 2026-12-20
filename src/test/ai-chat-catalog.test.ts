import { describe, expect, it } from 'vitest'
import { catalogProduct, loadCatalogContext, productDimensionsMm } from '../../supabase/functions/ai-chat/catalog'
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy'

describe('Assistant business rules', () => {
  it('discloses fulfillment after received payment without delaying invoice or visualization preparation', () => {
    expect(SYSTEM_PROMPT).toContain('In every final order summary and every successful order confirmation')
    expect(SYSTEM_PROMPT).toContain('Pasūtījuma izpildi sākam pēc samaksas saņemšanas.')
    expect(SYSTEM_PROMPT).toContain('Мы приступаем к выполнению заказа после получения оплаты.')
    expect(SYSTEM_PROMPT).toContain('Placing or confirming an order is NOT payment')
    expect(SYSTEM_PROMPT).toContain('The invoice and visualization can still be prepared immediately before payment')
  })
  it('treats the mockup as an immediate visualization with logo and wishes, not a later sketch', () => {
    expect(SYSTEM_PROMPT).toContain('mockup/design sketch IS this visualization')
    expect(SYSTEM_PROMPT).toContain('upload their logo in the visualization form and describe what they want')
    expect(SYSTEM_PROMPT).toContain('Do not suggest waiting 24 hours for a separate sketch')
    expect(SYSTEM_PROMPT).not.toContain('Free design sketch within 24 hours')
    expect(SYSTEM_PROMPT).not.toContain('A free design sketch from us within 24 hours remains available')
  })
  it('reuses supplied chat files and wishes in the shop form without claiming an image already exists', () => {
    expect(SYSTEM_PROMPT).toContain('Do not ask them to upload again or repeat their wishes')
    expect(SYSTEM_PROMPT).toContain('explicit consent are complete')
    expect(SYSTEM_PROMPT).toContain('Do not claim a completed image exists before generation succeeds')
  })
  it('requires itemized price calculations with a total and all applicable extras', () => {
    expect(SYSTEM_PROMPT).toContain('price, cost, a price range or an estimate')
    expect(SYSTEM_PROMPT).toContain('quantity × catalog unit price = line subtotal')
    expect(SYSTEM_PROMPT).toContain('sum of ALL known line amounts')
    expect(SYSTEM_PROMPT).toContain('Calculate in cents')
    expect(SYSTEM_PROMPT).toContain('100 × 0.76 EUR = 76.00 EUR')
    expect(SYSTEM_PROMPT).toContain('Known-cost total including VAT: 378.50 EUR')
    expect(SYSTEM_PROMPT).toContain('190.00 EUR + 302.50 EUR = 492.50 EUR')
  })
  it('does not double-charge preparation, mould creation or VAT in estimates', () => {
    expect(SYSTEM_PROMPT).toContain('not per item, design or piece')
    expect(SYSTEM_PROMPT).toContain('unless the customer actually requests a new custom mould')
    expect(SYSTEM_PROMPT).toContain('eligible repeat order excludes preparation')
    expect(SYSTEM_PROMPT).toContain('do not add VAT again')
    expect(SYSTEM_PROMPT).toContain('separate itemized calculation for each scenario')
  })
  it('keeps missing quantities and unknown extra costs out of final totals', () => {
    expect(SYSTEM_PROMPT).toContain('never invent a quantity')
    expect(SYSTEM_PROMPT).toContain('NEVER zero or an invented amount')
    expect(SYSTEM_PROMPT).toContain('known-cost subtotal when any applicable cost is unknown')
    expect(SYSTEM_PROMPT).toContain('Do not manufacture a numerical grand total')
    expect(SYSTEM_PROMPT).toContain("a customer's proposed price is not a confirmed rate")
  })
  it('answers contact timing with daily round-the-clock hours and unrestricted calls', () => {
    expect(SYSTEM_PROMPT).toContain('every day 00:00–24:00, Latvia time')
    expect(SYSTEM_PROMPT).toContain('no prior arrangement is required for phone calls')
    expect(SYSTEM_PROMPT).toContain('Never say the phone schedule is unknown or unconfirmed')
    expect(SYSTEM_PROMPT).toContain('In-person meetings should be arranged separately')
    expect(SYSTEM_PROMPT).toContain('звоните в любое удобное время')
  })
  it('prefers the company email while accepting the valid private email', () => {
    expect(SYSTEM_PROMPT).toContain('email info@luxurychocolate.lv')
    expect(SYSTEM_PROMPT).toContain('private email ilze.eisaka@gmail.com is also correct and valid')
    expect(SYSTEM_PROMPT).toContain('Never call ilze.eisaka@gmail.com incorrect, invalid or a mistake')
    expect(SYSTEM_PROMPT).toContain('never apologize for previously providing it')
    expect(SYSTEM_PROMPT).toContain('both emails are valid and the company email is preferred')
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
    expect(row).toEqual({ name: 'Шоколад', originalName: 'Šokolāde', url: 'https://luxurychocolate.lv/veikals/cake-chocolate?lang=ru', visualizationUrl: 'https://luxurychocolate.lv/veikals/cake-chocolate?lang=ru&vizualizacija=1', price: '0.50', currency: 'EUR' })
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
  it('exposes both 24 × 38 mm dimensions from the cake oval description', () => {
    const product = { slug: 'oval', name: '3.8 cm šokolādes ovāli kūkām', name_i18n: {}, price_cents: 76, currency: 'EUR',
      description: 'Šokolādes izmērs ir 3,8 cm garums, 2,4 cm augstums, 0.3 cm biezums.' }
    expect(catalogProduct(product, 'ru').dimensionsMm).toEqual([24, 38])
    expect(SYSTEM_PROMPT).toContain('compare BOTH face dimensions')
    expect(SYSTEM_PROMPT).toContain('offer it before the 12 × 28 mm rectangle')
  })
  it('normalizes centimetres, millimetres and rotation without confusing thickness with width', () => {
    expect(productDimensionsMm({ name: '2.8 x 1.2 x 0.3 cm' })).toEqual([12, 28])
    expect(productDimensionsMm({ name: '38 × 24 mm' })).toEqual([24, 38])
    expect(productDimensionsMm({ name: '3.8 cm šokolāde' })).toBeUndefined()
  })
  it('acts at once: combines known details, links the visualization form and asks for the needed date', () => {
    expect(SYSTEM_PROMPT).toContain('DO EVERYTHING POSSIBLE IMMEDIATELY')
    expect(SYSTEM_PROMPT).toContain('Never reply with only a referral to Ilze')
    expect(SYSTEM_PROMPT).toContain('supplied visualizationUrl')
    expect(SYSTEM_PROMPT).toContain('ask them to state the date by which they need it')
    expect(SYSTEM_PROMPT).toContain('we will do everything we can to make it in time')
    expect(SYSTEM_PROMPT).toContain('never a guarantee')
  })
  it('completes the order in the chat without deferring decisions to Ilze', () => {
    expect(SYSTEM_PROMPT).toContain('COMPLETE THE ORDER HERE AND NOW')
    expect(SYSTEM_PROMPT).toContain('nothing is left to be agreed with Ilze later')
    expect(SYSTEM_PROMPT).toContain('ask in ONE numbered list for ALL details still missing')
    expect(SYSTEM_PROMPT).toContain('Never say an order is placed before the customer explicitly confirms the complete summary')
    expect(SYSTEM_PROMPT).not.toContain('with Ilze confirming')
    expect(SYSTEM_PROMPT).not.toContain("subject to Ilze's confirmation")
    expect(SYSTEM_PROMPT).not.toContain('subject to confirmation with Ilze')
  })
})
