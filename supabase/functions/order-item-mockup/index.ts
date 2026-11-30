import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { editImage, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.1.11'
import { z } from 'npm:zod@3'
import { initWasm, Resvg } from 'npm:@resvg/resvg-wasm@2.6.2'

let wasmReady: Promise<void> | null = null
async function svgToPng(svg: string): Promise<Blob | null> {
  try {
    wasmReady ??= initWasm(fetch('https://unpkg.com/@resvg/resvg-wasm@2.6.2/index_bg.wasm'))
    await wasmReady
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1024 }, background: 'white' }).render().asPng()
    return new Blob([png], { type: 'image/png' })
  } catch { return null }
}

const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
const BUCKET = 'customer-logos'

const MAILBOX = /^(gmail|inbox|yahoo|outlook|hotmail|icloud|mail|one|apollo|tvnet|live)\./i
// Reads the client's website theme/CSS colours so packaging matches their brand style.
async function brandColors(notes: string | null, email: string | null): Promise<string | null> {
  const site = notes?.match(/https?:\/\/[^\s]+/)?.[0] ?? (email && !MAILBOX.test(email.split('@')[1] ?? '') ? `https://${email.split('@')[1]}` : null)
  if (!site) return null
  try {
    const html = await fetch(site, { signal: AbortSignal.timeout(6000) }).then(r => r.ok ? r.text() : '')
    const theme = html.match(/name=["']theme-color["'][^>]*content=["']([^"']+)/i)?.[1]
    const counts = new Map<string, number>()
    for (const m of html.matchAll(/#([0-9a-f]{6})\b/gi)) { const c = '#' + m[1].toLowerCase(); counts.set(c, (counts.get(c) ?? 0) + 1) }
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c)
    const list = [theme, ...top].filter(Boolean)
    return list.length ? `${site}: ${list.join(', ')}` : null
  } catch { return null }
}

// Puts the client's logo onto our catalog product photo for the Order Sheet main image.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const parsed = z.object({ orderItemId: z.string().uuid() }).safeParse(await req.json())
    if (!parsed.success) return json({ error: 'Invalid input' }, 400)
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
    const { data: auth } = token ? await db.auth.getUser(token) : { data: null }
    if (!auth?.user) return json({ error: 'Unauthorized' }, 401)
    const { data: item } = await db.from('order_items').select('id, order_id, product_id, product_slug, product_name, logos, logo_url, notes, custom_text').eq('id', parsed.data.orderItemId).maybeSingle()
    if (!item) return json({ error: 'Not found' }, 404)
    const { data: order } = await db.from('orders').select('user_id, notes, customer_email').eq('id', item.order_id).maybeSingle()
    const { data: roles } = await db.from('user_roles').select('role').eq('user_id', auth.user.id)
    const admin = roles?.some((r: { role: string }) => r.role === 'admin')
    if (!admin && order?.user_id !== auth.user.id) return json({ error: 'Forbidden' }, 403)

    const { data: existing } = await db.from('order_item_mockups').select('storage_path').eq('order_item_id', item.id).maybeSingle()
    if (existing) return json({ found: true, storage_path: existing.storage_path })

    let productId = item.product_id
    if (!productId && item.product_slug) productId = (await db.from('products').select('id').eq('slug', item.product_slug).maybeSingle()).data?.id
    if (!productId) return json({ found: false, reason: 'no_product' })
    const { data: imgs } = await db.from('product_images').select('url, is_primary, sort_order').eq('product_id', productId)
    const photoUrl = [...(imgs ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)[0]?.url
    if (!photoUrl) return json({ found: false, reason: 'no_photo' })

    // Every file the client attached is used (SVG rasterized), together with the saved client logo.
    const logos: { blob: Blob; label: string }[] = []
    const { data: saved } = await db.from('order_client_logos').select('storage_path').eq('order_id', item.order_id).maybeSingle()
    const savedLogo = saved ? (await db.storage.from(BUCKET).download(saved.storage_path)).data : null
    const refs = [...(Array.isArray(item.logos) ? item.logos : []), ...(item.logo_url && !(item.logos ?? []).some((l: { url?: string }) => l?.url === item.logo_url) ? [{ url: item.logo_url, filename: 'logo' }] : [])] as { url?: string; filename?: string; quantity?: number }[]
    for (const r of refs) {
      if (!r?.url) continue
      const m = r.url.match(/\/storage\/v1\/object\/(?:public|sign)\/customer-logos\/([^?]+)/)
      let blob = m ? (await db.storage.from(BUCKET).download(decodeURIComponent(m[1]))).data : await fetch(r.url).then(x => x.ok ? x.blob() : null).catch(() => null)
      if (!blob) continue
      const name = r.filename ?? ''
      if (blob.type.includes('svg') || /\.svg$/i.test(name)) blob = await svgToPng(await blob.text())
      else if (!blob.type.startsWith('image/')) blob = null // PDF etc: covered by the saved client logo
      const label = `client file "${name}"${r.quantity ? ` (client quantity ${r.quantity})` : ''}`
      if (blob) logos.push({ blob, label })
      else if (savedLogo && !logos.some(l => l.blob === savedLogo)) logos.push({ blob: savedLogo, label })
    }
    if (savedLogo && !logos.some(l => l.blob === savedLogo)) logos.push({ blob: savedLogo, label: "client's main logo" })
    const logo = logos[0]?.blob ?? null
    if (!logo) return json({ found: false, reason: 'no_logo' })
    const photo = await fetch(photoUrl).then(r => r.ok ? r.blob() : null)
    if (!photo) return json({ found: false, reason: 'no_photo' })

    const comments = [item.custom_text, item.notes].filter(Boolean).join(' | ')
    const brand = await brandColors(order?.notes ?? null, order?.customer_email ?? null)
    const result = await editImage({ model: 'openai/gpt-image-2.5-sunburst', image: [photo, ...logos.map(l => l.blob)], n: 1, size: 'auto', quality: 'high', output_format: 'png',
      prompt: `Image 1 is our Luxury Chocolate catalog product photo (${item.product_name}). ${logos.map((l, i) => `Image ${i + 2} is the ${l.label}.`).join(' ')}${brand ? ` Ribbons, stickers and packaging prints must match the client's website colour style (${brand}) unless the client instructions say otherwise.` : ''}${comments ? ` CLIENT INSTRUCTIONS (must be followed exactly, they decide which logo goes where, e.g. on ribbons, bags, stickers or chocolates): ${comments}.` : ''} Apply the client's logos onto the product in image 1 — where the client instructions name a place (ribbon, bag, sticker, box) put that logo exactly there, otherwise onto the surface of the chocolates, reproducing its lettering, colors and symbols faithfully, as a natural print/engraving on the chocolate. If a chocolate in image 1 already shows another logo or text (e.g. a white chocolate oval), completely replace that old logo with the client's logo on the same chocolate. CRITICAL: keep every chocolate piece exactly as in image 1 — same chocolate color (brown stays brown, white stays white), same shapes, same sizes, same quantity. Do NOT turn any chocolate piece into a solid black or colored circle/badge/sticker; the logo must be a print on the existing chocolate, not a replacement of it. Transparent stickers and bags must show the product underneath unchanged, including its natural folds, creases and grooves (e.g. the middle groove of a fortune cookie); never smooth or fill them. Keep the product, packaging, background and composition exactly the same. Photorealistic, no extra text, no watermark.` })
    const b64 = result.data?.[0]?.b64_json
    if (!b64) throw new Error('No image returned')
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
    const path = `order-mockups/${item.order_id}/${item.id}.png`
    const { error: upErr } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/png', upsert: true })
    if (upErr) throw upErr
    const { error: saveErr } = await db.from('order_item_mockups').upsert({ order_item_id: item.id, order_id: item.order_id, storage_path: path })
    if (saveErr) throw saveErr
    return json({ found: true, storage_path: path })
  } catch (e) {
    console.error('order-item-mockup failed', e instanceof GatewayError ? { code: e.code } : e instanceof Error ? e.message : e)
    return json({ error: e instanceof Error ? e.message : 'error' }, 500)
  }
})
