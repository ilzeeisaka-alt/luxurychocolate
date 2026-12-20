import { SHOP_DELIVERY_RATES } from './shipping.ts'
import { DARK_CHOCOLATE_SLUG } from './chocolate-choice.ts'

// Service products added as their own order lines; prices are always read from the catalog.
export const PREP_FEE_PRODUCT_ID = '006bc6f2-bbb0-4b9e-992f-40b195b641ed'
export const CALLEBAUT_CHOICE_SLUG = 'callebaut-ipaso-garsu-izvele-apdrukai'
export const HIDE_SHEET_MARKER = '[bez vizualizācijas]'
export const MAX_ORDERS_PER_CONVERSATION = 3
export const MAX_LOGO_BYTES = 20 * 1024 * 1024
export const MAX_LOGO_FILES = 8

// Same Latvian labels the shop saves on orders.
export const SHIPPING_LV_LABELS: Record<string, string> = {
  pickup: 'Izņemt uz vietas — Kandavas iela 29A, Rīga',
  venipak_pakomats: 'Venipak pakomāts',
  courier_riga: 'Piegāde Rīgā',
  venipak_lv: 'Venipak Latvija',
  venipak_baltic: 'Venipak Baltija',
  venipak_scandi: 'Venipak Skandināvija',
  venipak_eu: 'Venipak Eiropa',
  venipak_world: 'Venipak Pasaule',
}

export type Chocolate = 'white' | 'dark' | 'milk' | 'callebaut'

export interface ChatOrderInput {
  items: { product_slug: string; quantity: number; design_notes: string | null }[]
  chocolate: Chocolate
  chocolate_details: string | null
  first_order: boolean
  delivery_id: string
  delivery_address: string | null
  delivery_city: string | null
  delivery_postal_code: string | null
  delivery_country: string | null
  needed_date: string
  event_name: string | null
  company_name: string | null
  registration_number: string | null
  vat_number: string | null
  legal_address: string | null
  website: string | null
  contact_name: string
  contact_title: string | null
  email: string
  phone: string
  quoted_total_cents: number
}

const text = { type: 'string' } as const
const optional = { type: ['string', 'null'] } as const

export const PLACE_ORDER_TOOL = {
  type: 'function' as const,
  name: 'place_order',
  description: 'Creates the real shop order, its invoice and its visualization document from the details the customer gave in this chat. Call ONLY after the customer explicitly confirmed the complete final order summary. The server reads prices from the catalog and rejects a total that differs from the confirmed one.',
  strict: true,
  parameters: {
    type: 'object',
    additionalProperties: false,
    required: ['items', 'chocolate', 'chocolate_details', 'first_order', 'delivery_id', 'delivery_address', 'delivery_city', 'delivery_postal_code', 'delivery_country', 'needed_date', 'event_name', 'company_name', 'registration_number', 'vat_number', 'legal_address', 'website', 'contact_name', 'contact_title', 'email', 'phone', 'quoted_total_cents'],
    properties: {
      items: {
        type: 'array',
        description: 'Chocolate products only. Never list preparation, chocolate-choice or delivery here; the server adds them.',
        items: {
          type: 'object', additionalProperties: false, required: ['product_slug', 'quantity', 'design_notes'],
          properties: {
            product_slug: { ...text, description: 'Slug from the catalog product URL, the part after /veikals/ and before ?' },
            quantity: { type: 'integer' },
            design_notes: { ...optional, description: 'Customer wishes for this item: logo placement, colours, text.' },
          },
        },
      },
      chocolate: { type: 'string', enum: ['white', 'dark', 'milk', 'callebaut'] },
      chocolate_details: { ...optional, description: 'Callebaut flavour or other chocolate remark.' },
      first_order: { type: 'boolean', description: 'true for a first chocolate-printing order (preparation is charged), false for a repeat order.' },
      delivery_id: { type: 'string', enum: SHOP_DELIVERY_RATES.map(rate => rate.id) },
      delivery_address: { ...optional, description: 'Street and house; null for pickup.' },
      delivery_city: optional,
      delivery_postal_code: optional,
      delivery_country: optional,
      needed_date: { ...text, description: 'Date the order is needed, YYYY-MM-DD.' },
      event_name: optional,
      company_name: { ...optional, description: 'null for a private person.' },
      registration_number: optional,
      vat_number: optional,
      legal_address: optional,
      website: optional,
      contact_name: { ...text, description: 'First and last name of the contact person.' },
      contact_title: { ...optional, description: 'Job title of the contact person.' },
      email: text,
      phone: text,
      quoted_total_cents: { type: 'integer', description: 'Grand total in cents exactly as shown in the summary the customer confirmed.' },
    },
  },
}

export function chocolateChoiceSlug(chocolate: Chocolate): string | null {
  if (chocolate === 'dark' || chocolate === 'milk') return DARK_CHOCOLATE_SLUG
  return chocolate === 'callebaut' ? CALLEBAUT_CHOICE_SLUG : null
}

/** Shop prices include 21% VAT; the order saves the VAT share of the gross total. */
export function chatOrderTotals(lines: { unitCents: number; quantity: number }[], shippingCents: number) {
  const subtotal = lines.reduce((sum, line) => sum + line.unitCents * line.quantity, 0)
  const total = subtotal + shippingCents
  return { subtotal, shipping: shippingCents, tax: total - Math.round(total / 1.21), total }
}

const CHOCOLATE_LV: Record<Chocolate, string> = { white: 'baltā', dark: 'tumšā', milk: 'piena', callebaut: 'Callebaut īpašā garša' }

/** Labels double as lookup keys for the invoice, the Order Sheet and repeat-customer prefill. */
export function chatOrderNotes(input: ChatOrderInput) {
  return [
    input.registration_number ? `Reģistrācijas numurs: ${input.registration_number}` : null,
    input.legal_address ? `Juridiskā adrese: ${input.legal_address}` : null,
    input.event_name ? `Pasākuma nosaukums: ${input.event_name}` : null,
    `Pasākuma datums / laiks: ${input.needed_date}`,
    input.website ? `Mājaslapa: ${input.website.replace(/\s+/g, '')}` : null,
    `Šokolāde: ${CHOCOLATE_LV[input.chocolate]}${input.chocolate_details ? ` — ${input.chocolate_details}` : ''}`,
    input.first_order ? 'Pirmais apdrukas pasūtījums' : 'Atkārtots apdrukas pasūtījums',
  ].filter(Boolean).join('\n')
}

export function isLogoFile(file: { name: string; size: number }) {
  return /\.(png|jpe?g|webp|svg)$/i.test(file.name) && file.size > 0 && file.size <= MAX_LOGO_BYTES
}
