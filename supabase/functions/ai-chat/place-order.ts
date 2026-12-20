import { z } from 'npm:zod@3'
import { SHOP_DELIVERY_RATES } from './shipping.ts'
import { sendOrderDocuments } from '../_shared/order-documents.ts'
import type { ChatAttachment } from './attachments.ts'
import {
  chatOrderNotes, chatOrderTotals, chocolateChoiceSlug, HIDE_SHEET_MARKER, isLogoFile, MAX_LOGO_FILES,
  MAX_ORDERS_PER_CONVERSATION, PREP_FEE_PRODUCT_ID, SHIPPING_LV_LABELS,
} from './order.ts'

const line = (max: number) => z.string().trim().min(1).max(max)
const optional = (max: number) => z.string().trim().max(max).nullable().transform(v => v || null)

const OrderSchema = z.object({
  items: z.array(z.object({ product_slug: line(200), quantity: z.number().int().min(1).max(100000), design_notes: optional(2000) })).min(1).max(20),
  chocolate: z.enum(['white', 'dark', 'milk', 'callebaut']),
  chocolate_details: optional(300),
  first_order: z.boolean(),
  delivery_id: z.enum(SHOP_DELIVERY_RATES.map(rate => rate.id) as [string, ...string[]]),
  delivery_address: optional(300), delivery_city: optional(100), delivery_postal_code: optional(30), delivery_country: optional(60),
  needed_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  event_name: optional(200),
  company_name: optional(200), registration_number: optional(60), vat_number: optional(40), legal_address: optional(300), website: optional(200),
  contact_name: line(120), contact_title: optional(120),
  email: z.string().trim().email().max(255), phone: line(40),
  quoted_total_cents: z.number().int().min(0),
})

type Product = { id: string; slug: string; name: string; name_i18n: Record<string, string> | null; price_cents: number; currency: string }
export type PlaceOrderResult =
  | { ok: true; orderId: string; orderNumber: string; summary: string; documentsEmailed: boolean }
  | { ok: false; reason: string }

const eur = (cents: number) => `${(cents / 100).toFixed(2)} EUR`

// deno-lint-ignore no-explicit-any
export async function placeChatOrder(db: any, context: { conversationId: string; userId?: string; lang: string; rawArguments: string }): Promise<PlaceOrderResult> {
  let json: unknown
  try { json = JSON.parse(context.rawArguments) } catch { return { ok: false, reason: 'Order details could not be read. Show the summary again and ask for confirmation.' } }
  const parsed = OrderSchema.safeParse(json)
  if (!parsed.success) return { ok: false, reason: `Missing or invalid details: ${Object.keys(parsed.error.flatten().fieldErrors).join(', ')}. Ask the customer only for these.` }
  const input = parsed.data
  const delivery = SHOP_DELIVERY_RATES.find(rate => rate.id === input.delivery_id)!
  if (delivery.id !== 'pickup' && !input.delivery_address) return { ok: false, reason: 'Delivery address is missing. Ask the customer for it.' }

  const fields = 'id,slug,name,name_i18n,price_cents,currency'
  const slugs = [...new Set(input.items.map(item => item.product_slug))]
  const { data: found, error: productError } = await db.from('products').select(fields).eq('published', true).in('slug', slugs)
  if (productError) throw productError
  const bySlug = new Map<string, Product>((found ?? []).map((p: Product) => [p.slug, p]))
  const missing = slugs.filter(slug => !bySlug.has(slug))
  if (missing.length) return { ok: false, reason: `These products are not in the published catalog: ${missing.join(', ')}. Use only slugs from supplied catalog URLs.` }

  const services: Product[] = []
  if (input.first_order) {
    const { data, error } = await db.from('products').select(fields).eq('published', true).eq('id', PREP_FEE_PRODUCT_ID).maybeSingle()
    if (error) throw error
    if (!data) return { ok: false, reason: 'The preparation product is unavailable, so the order was not created.' }
    services.push(data)
  }
  const choiceSlug = chocolateChoiceSlug(input.chocolate)
  if (choiceSlug) {
    const { data, error } = await db.from('products').select(fields).eq('published', true).eq('slug', choiceSlug).maybeSingle()
    if (error) throw error
    if (!data) return { ok: false, reason: 'The chocolate-choice product is unavailable, so the order was not created.' }
    services.push(data)
  }

  const name = (p: Product) => p.name_i18n?.[context.lang] || p.name
  const lines = [
    ...input.items.map(item => ({ product: bySlug.get(item.product_slug)!, quantity: item.quantity, notes: item.design_notes, service: false })),
    ...services.map(product => ({ product, quantity: 1, notes: null as string | null, service: true })),
  ]
  const totals = chatOrderTotals(lines.map(l => ({ unitCents: l.product.price_cents, quantity: l.quantity })), delivery.cents)
  const summary = [
    ...lines.map(l => `${l.quantity} × ${name(l.product)} (${eur(l.product.price_cents)}) = ${eur(l.product.price_cents * l.quantity)}`),
    `Delivery (${delivery.name}): ${eur(delivery.cents)}`,
    `Total including 21% VAT: ${eur(totals.total)}`,
  ].join('\n')
  if (totals.total !== input.quoted_total_cents) {
    return { ok: false, reason: `The confirmed total ${eur(input.quoted_total_cents)} differs from the catalog calculation, so NO order was created. Correct calculation:\n${summary}\nShow this corrected summary and ask the customer to confirm it again.` }
  }

  const marker = `AI čata pasūtījums · saruna ${context.conversationId}`
  const { data: earlier, error: earlierError } = await db.from('orders').select('id,order_number,total_cents,created_at').like('admin_notes', `${marker}%`).order('created_at', { ascending: false }).limit(MAX_ORDERS_PER_CONVERSATION)
  if (earlierError) throw earlierError
  const duplicate = (earlier ?? []).find((o: { total_cents: number; created_at: string }) => o.total_cents === totals.total && Date.now() - new Date(o.created_at).getTime() < 15 * 60 * 1000)
  if (duplicate) return { ok: true, orderId: duplicate.id, orderNumber: duplicate.order_number, summary, documentsEmailed: false }
  if ((earlier ?? []).length >= MAX_ORDERS_PER_CONVERSATION) return { ok: false, reason: 'This conversation already placed the maximum number of orders. Give the earlier order numbers and Ilze\'s contact line.' }

  const { data: messages, error: messageError } = await db.from('chat_messages').select('attachments').eq('conversation_id', context.conversationId).order('created_at', { ascending: true }).limit(100)
  if (messageError) throw messageError
  const attachments = (messages ?? []).flatMap((m: { attachments: ChatAttachment[] | null }) => m.attachments ?? []) as ChatAttachment[]
  const otherFiles = attachments.filter(file => !isLogoFile(file)).map(file => file.name)

  const { data: order, error: orderError } = await db.from('orders').insert({
    user_id: context.userId ?? null,
    customer_email: input.email,
    customer_name: [input.contact_name, input.contact_title].filter(Boolean).join(' '),
    customer_phone: input.phone,
    company_name: input.company_name ?? input.contact_name,
    vat_number: input.vat_number,
    shipping_address: input.delivery_address ?? input.legal_address,
    shipping_city: input.delivery_city, shipping_postal_code: input.delivery_postal_code, shipping_country: input.delivery_country,
    shipping_method: SHIPPING_LV_LABELS[delivery.id],
    notes: chatOrderNotes(input),
    admin_notes: [marker, otherFiles.length ? `Citi faili sarunā: ${otherFiles.join(', ')}` : null].filter(Boolean).join('\n'),
    subtotal_cents: totals.subtotal, shipping_cents: totals.shipping, tax_cents: totals.tax, total_cents: totals.total,
    currency: 'EUR', status: 'pending',
  }).select('id, order_number').single()
  if (orderError || !order) throw orderError ?? new Error('Order not created')

  const { data: items, error: itemsError } = await db.from('order_items').insert(lines.map(l => ({
    order_id: order.id, product_id: l.product.id, product_slug: l.product.slug, product_name: name(l.product), product_type: 'product',
    quantity: l.quantity, unit_price_cents: l.product.price_cents, total_price_cents: l.product.price_cents * l.quantity,
    chocolate_type: l.service ? null : input.chocolate,
    notes: l.service ? (l.product.id === PREP_FEE_PRODUCT_ID ? null : HIDE_SHEET_MARKER) : l.notes,
  }))).select('id, product_id')
  if (itemsError) {
    await db.from('orders').delete().eq('id', order.id)
    throw itemsError
  }

  // Chat logo images become the order's design files; a failed copy never loses the order.
  try {
    const logos: { url: string; filename: string }[] = []
    for (const file of attachments.filter(isLogoFile).slice(-MAX_LOGO_FILES)) {
      const { data: blob } = await db.storage.from('chat-attachments').download(file.path)
      if (!blob) continue
      const path = `chat-orders/${order.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120)}`
      const { error } = await db.storage.from('customer-logos').upload(path, blob, { contentType: blob.type || undefined })
      if (!error) logos.push({ url: `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/sign/customer-logos/${path}`, filename: file.name })
    }
    const serviceIds = new Set(services.map(s => s.id))
    const designItems = (items ?? []).filter((i: { product_id: string }) => !serviceIds.has(i.product_id)).map((i: { id: string }) => i.id)
    if (logos.length && designItems.length) {
      await db.from('order_items').update({ logos, logo_url: logos[0].url, logo_filename: logos[0].filename }).in('id', designItems)
    }
  } catch (error) {
    console.error('Chat order logo copy failed:', error instanceof Error ? error.message : 'Unknown error')
  }

  let documentsEmailed = false
  if (context.userId) {
    try { documentsEmailed = Boolean((await sendOrderDocuments(db, order.id, context.userId, 'chat-order')).sent) }
    catch (error) { console.error('Chat order documents email failed:', error instanceof Error ? error.message : 'Unknown error') }
  }
  return { ok: true, orderId: order.id, orderNumber: order.order_number, summary, documentsEmailed }
}
