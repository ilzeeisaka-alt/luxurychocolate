import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { SHOP_DELIVERY_RATES } from '../../supabase/functions/ai-chat/shipping'
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy'

describe('published delivery information', () => {
  it.each(['src/pages/Grozs.tsx', 'src/pages/Rekins.tsx', 'supabase/functions/create-shop-checkout/index.ts'])('matches existing shop tariffs in %s', path => {
    const source = readFileSync(path, 'utf8')
    for (const rate of SHOP_DELIVERY_RATES) {
      const line = source.split('\n').find(line => line.includes(`"${rate.id}"`) || line.trim().startsWith(`${rate.id}:`))
      expect(line, rate.id).toMatch(new RegExp(`cents: ${rate.cents}\\s*[,}]`))
    }
  })
  it('gives the assistant known Riga delivery and complete total without charging VAT again', () => {
    expect(SYSTEM_PROMPT).toContain('Delivery in Riga: 30.25 EUR')
    expect(SYSTEM_PROMPT).toContain('Never say its cost is unknown')
    expect(SYSTEM_PROMPT).toContain('include it ONCE in the estimate total')
    expect(SYSTEM_PROMPT).toContain('76.00 EUR products + 302.50 EUR preparation + 30.25 EUR delivery = 408.75 EUR')
    expect(SYSTEM_PROMPT).toContain('If the customer explicitly chooses pickup or a Venipak option')
    expect(SYSTEM_PROMPT).toContain('distinguish an unselected method from an unknown price')
  })
})