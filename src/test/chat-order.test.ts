import { describe, expect, it } from 'vitest'
import { chatOrderNotes, chatOrderTotals, chocolateChoiceSlug, isLogoFile, CALLEBAUT_CHOICE_SLUG, PLACE_ORDER_TOOL, SHIPPING_LV_LABELS } from '../../supabase/functions/ai-chat/order'
import type { ChatOrderInput } from '../../supabase/functions/ai-chat/order'
import { DARK_CHOCOLATE_SLUG } from '../../supabase/functions/ai-chat/chocolate-choice'
import { SHOP_DELIVERY_RATES } from '../../supabase/functions/ai-chat/shipping'
import { SYSTEM_PROMPT } from '../../supabase/functions/ai-chat/policy'

const input: ChatOrderInput = {
  items: [{ product_slug: 'x', quantity: 100, design_notes: null }], chocolate: 'dark', chocolate_details: null, first_order: true,
  delivery_id: 'courier_riga', delivery_address: 'Brīvības 1', delivery_city: 'Rīga', delivery_postal_code: 'LV-1010', delivery_country: 'Latvija',
  needed_date: '2027-01-15', event_name: 'Gada balle', company_name: 'SIA Tests', registration_number: '40000000000', vat_number: 'LV40000000000',
  legal_address: 'Brīvības 1, Rīga', website: 'tests.lv', contact_name: 'Anna Bērziņa', contact_title: 'Direktore', email: 'anna@example.com', phone: '+371 20000000',
  quoted_total_cents: 71125,
}

describe('orders placed from the chat', () => {
  it('totals a first dark-chocolate order with Riga delivery to 711.25 EUR, VAT included', () => {
    const totals = chatOrderTotals([{ unitCents: 76, quantity: 100 }, { unitCents: 30250, quantity: 1 }, { unitCents: 30250, quantity: 1 }], 3025)
    expect(totals).toEqual({ subtotal: 68100, shipping: 3025, tax: 71125 - Math.round(71125 / 1.21), total: 71125 })
  })

  it('adds one chocolate-choice product for dark, milk or Callebaut and none for white', () => {
    expect(chocolateChoiceSlug('white')).toBeNull()
    expect(chocolateChoiceSlug('dark')).toBe(DARK_CHOCOLATE_SLUG)
    expect(chocolateChoiceSlug('milk')).toBe(DARK_CHOCOLATE_SLUG)
    expect(chocolateChoiceSlug('callebaut')).toBe(CALLEBAUT_CHOICE_SLUG)
  })

  it('saves the labels the invoice and visualization read', () => {
    const notes = chatOrderNotes(input).split('\n')
    expect(notes).toContain('Reģistrācijas numurs: 40000000000')
    expect(notes).toContain('Juridiskā adrese: Brīvības 1, Rīga')
    expect(notes).toContain('Pasākuma nosaukums: Gada balle')
    expect(notes).toContain('Pasākuma datums / laiks: 2027-01-15')
    expect(notes).toContain('Mājaslapa: tests.lv')
  })

  it('offers every shop delivery option and uses only image files as logos', () => {
    expect(Object.keys(SHIPPING_LV_LABELS)).toEqual(SHOP_DELIVERY_RATES.map(rate => rate.id))
    expect(PLACE_ORDER_TOOL.parameters.properties.delivery_id.enum).toEqual(SHOP_DELIVERY_RATES.map(rate => rate.id))
    expect(isLogoFile({ name: 'logo.SVG', size: 1000 })).toBe(true)
    expect(isLogoFile({ name: 'brief.pdf', size: 1000 })).toBe(false)
  })

  it('asks for everything in the invoice and visualization and places the order only through the tool', () => {
    for (const detail of ['registration number', 'VAT number', 'legal address', 'website', 'job title', 'postal code'])
      expect(SYSTEM_PROMPT).toContain(detail)
    expect(SYSTEM_PROMPT).toContain('call the place_order tool')
    expect(SYSTEM_PROMPT).toContain('ONLY after the tool result says it was created')
  })
})
