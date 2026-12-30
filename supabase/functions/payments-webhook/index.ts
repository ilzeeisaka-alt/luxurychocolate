// Stripe webhook handler — creates orders + order_items after successful payment.
// Auto-registered by Lovable Cloud for both sandbox and live (?env=sandbox|live).
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { checkoutShipping, paymentIsSettled } from "../_shared/order-notifications.ts";
import { sendOrderDocuments } from "../_shared/order-documents.ts";
import { canCompleteShopPayment, includedVatCents, shopPaymentDetails } from "../_shared/shop-payment-details.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const TIER_LABELS: Record<string, string> = {
  cake_choc_small_price: "Mazā kūku šokolāde (3-5 cm)",
  cake_choc_medium_price: "Vidējā kūku šokolāde (5-7 cm)",
  cake_choc_large_price: "Lielā kūku šokolāde (7-9 cm)",
  cake_choc_xl_price: "XL kūku šokolāde (9-12 cm)",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  const url = new URL(req.url);
  const rawEnv = url.searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") return new Response("Invalid environment", { status: 400, headers: corsHeaders });
  const env: StripeEnv = rawEnv;

  try {
    // Recovery is admin-only and re-reads Stripe; never accepts a claimed payment from a browser.
    if (url.searchParams.get("reconcile") === "1") {
      const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
      if (!token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
      const { data: auth, error: authError } = await supabase.auth.getUser(token);
      if (authError || !auth.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
      const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${token}` } } });
      const { data: isAdmin, error: roleError } = await caller.rpc("has_role", { _user_id: auth.user.id, _role: "admin" });
      if (roleError || !isAdmin) return new Response("Forbidden", { status: 403, headers: corsHeaders });
      const { orderId } = await req.json();
      if (typeof orderId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) return new Response("Invalid order", { status: 400, headers: corsHeaders });
      const { data: order, error } = await supabase.from("orders").select("stripe_session_id").eq("id", orderId).maybeSingle();
      if (error || !order?.stripe_session_id) throw new Error("Order has no Stripe session");
      const session = await createStripeClient(env).checkout.sessions.retrieve(order.stripe_session_id);
      if (session.metadata?.order_id !== orderId || session.metadata?.product_type !== "shop_order" || session.livemode !== (env === "live")) throw new Error("Stripe session does not match order");
      if (!paymentIsSettled(session)) return new Response("Payment not settled", { status: 409, headers: corsHeaders });
      await handleShopOrderCompleted(session, env);
      return new Response(JSON.stringify({ reconciled: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const event = await verifyWebhook(req, env);
    console.log("Webhook event:", event.type, "env:", env);

    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object;
      if (!paymentIsSettled(session)) return new Response(JSON.stringify({ received: true, pending: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const productType = (session.metadata || {}).product_type;
      if (productType === "shop_order") {
        await handleShopOrderCompleted(session, env);
      } else {
        await handleCheckoutCompleted(session, env);
      }
    } else {
      console.log("Unhandled event type:", event.type);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook error:", (err as Error).message);
    return new Response("Payment processing failed", { status: 500, headers: corsHeaders });
  }
});

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  const sessionId: string = session.id;

  // Idempotency — skip if already recorded
  const { data: existing } = await supabase
    .from("orders")
    .select("id,status")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();
  if (existing) {
    if (!["paid", "in_production", "shipped", "delivered"].includes(existing.status)) return;
    await sendOrderDocuments(supabase, existing.id, undefined, "paid");
    console.log("Order already exists for session:", sessionId);
    return;
  }

  // Fetch full session with line items + customer details from Stripe
  const stripe = createStripeClient(env);
  const fullSession = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items", "line_items.data.price"],
  });
  if (!paymentIsSettled(fullSession)) return;

  const md = (fullSession.metadata || {}) as Record<string, string>;
  const lineItem = fullSession.line_items?.data?.[0];
  const quantity = lineItem?.quantity || 1;
  const unitPriceCents = lineItem?.price?.unit_amount || 0;
  const totalCents = fullSession.amount_total || 0;
  const subtotalCents = fullSession.amount_subtotal || totalCents;

  const cd = fullSession.customer_details;
  const shipping = checkoutShipping(fullSession);
  const shippingAddr = shipping?.address || cd?.address;

  // Insert order
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: md.userId || null,
      status: "paid",
      stripe_session_id: sessionId,
      stripe_payment_intent_id:
        typeof fullSession.payment_intent === "string"
          ? fullSession.payment_intent
          : fullSession.payment_intent?.id || null,
      customer_email: cd?.email || fullSession.customer_email || "",
      customer_name: cd?.name || shipping?.name || null,
      customer_phone: cd?.phone || null,
      currency: (fullSession.currency || "eur").toUpperCase(),
      subtotal_cents: subtotalCents,
      total_cents: totalCents,
      tax_cents: fullSession.total_details?.amount_tax || includedVatCents(totalCents),
      shipping_cents: fullSession.total_details?.amount_shipping || 0,
      shipping_address: shippingAddr?.line1
        ? [shippingAddr.line1, shippingAddr.line2].filter(Boolean).join(", ")
        : null,
      shipping_city: shippingAddr?.city || null,
      shipping_postal_code: shippingAddr?.postal_code || null,
      shipping_country: shippingAddr?.country || null,
      paid_at: new Date().toISOString(),
      notes: md.notes || null,
    })
    .select()
    .single();

  if (orderErr || !order) {
    throw new Error(`Failed to insert order: ${orderErr?.message}`);
  }

  // Insert order item
  const tierId = md.tier || "cake_choc_medium_price";
  const productName = TIER_LABELS[tierId] || "Kūku šokolāde";
  const widthMm = md.width_mm ? Number(md.width_mm) : null;
  const heightMm = md.height_mm ? Number(md.height_mm) : null;
  const areaCm2 = md.area_cm2 ? Number(md.area_cm2) : null;

  const { error: itemErr } = await supabase.from("order_items").insert({
    order_id: order.id,
    product_type: md.product_type || "cake_chocolate",
    product_name: productName,
    shape: md.shape || null,
    width_mm: widthMm,
    height_mm: heightMm,
    area_cm2: areaCm2,
    chocolate_type: md.chocolate_type || null,
    quantity,
    unit_price_cents: unitPriceCents,
    total_price_cents: unitPriceCents * quantity,
    logo_url: md.logo_url || null,
    logo_filename: md.logo_filename || null,
    custom_text: md.custom_text || null,
    notes: md.notes || null,
  });

  if (itemErr) throw new Error(`Failed to insert order item: ${itemErr.message}`);

  await sendOrderDocuments(supabase, order.id, undefined, "paid");
  console.log("Order created:", order.order_number, "id:", order.id);

}

async function handleShopOrderCompleted(session: any, env: StripeEnv) {
  const sessionId: string = session.id;
  const md = (session.metadata || {}) as Record<string, string>;
  const orderId = md.order_id;
  if (!orderId) {
    throw new Error("shop_order missing order_id metadata");
  }

  // Idempotency
  const { data: existing } = await supabase
    .from("orders")
    .select("id, status, stripe_session_id, customer_email, customer_name, customer_phone, subtotal_cents, shipping_cents, shipping_address, shipping_city, shipping_postal_code, shipping_country, notes, vat_number")
    .eq("id", orderId)
    .maybeSingle();
  if (!existing) {
    throw new Error("Order not found");
  }
  if (existing.stripe_session_id && existing.stripe_session_id !== sessionId) throw new Error("Stripe session does not match saved order");
  if (["paid", "in_production", "shipped", "delivered"].includes(existing.status)) {
    await sendOrderDocuments(supabase, orderId, undefined, "paid");
    console.log("Order already paid:", orderId);
    return;
  }
  if (!canCompleteShopPayment(existing.status)) return;

  // Fetch full session for shipping/customer details + totals
  const stripe = createStripeClient(env);
  const fullSession = await stripe.checkout.sessions.retrieve(sessionId);
  if (!paymentIsSettled(fullSession)) return;
  const cd = fullSession.customer_details;
  const shipping = checkoutShipping(fullSession);
  const savedPaymentDetails = shopPaymentDetails(existing, shipping?.address, cd?.address);

  // Update only a pending order; settled records retain their saved purchase details.
  const { data: order, error: updErr } = await supabase
    .from("orders")
    .update({
      status: "paid",
      stripe_session_id: sessionId,
      stripe_payment_intent_id:
        typeof fullSession.payment_intent === "string"
          ? fullSession.payment_intent
          : (fullSession.payment_intent as any)?.id || null,
      customer_email: cd?.email || fullSession.customer_email || existing.customer_email || "",
      customer_name: cd?.name || shipping?.name || existing.customer_name || null,
      customer_phone: cd?.phone || existing.customer_phone || null,
      total_cents: fullSession.amount_total || 0,
      tax_cents: fullSession.total_details?.amount_tax || includedVatCents(fullSession.amount_total || 0, existing.vat_number),
      ...savedPaymentDetails,
      paid_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("status", "pending")
    .select()
    .single();

  if (updErr || !order) {
    throw new Error(`Failed to update shop order: ${updErr?.message}`);
  }

  // Clear user's cart
  if (order.user_id) {
    await supabase.from("cart_items").delete().eq("user_id", order.user_id);
  }

  // Create affiliate referral (pending — admin approves manually)
  try {
    await createAffiliateReferral(order);
  } catch (e) {
    console.error("Affiliate referral failed:", (e as Error).message);
  }

  await sendOrderDocuments(supabase, order.id, undefined, "paid");
  console.log("Shop order paid:", order.order_number);
}

async function createAffiliateReferral(order: any) {
  if (!order.affiliate_id) return;
  // Idempotency
  const { data: existing } = await supabase
    .from("affiliate_referrals")
    .select("id")
    .eq("order_id", order.id)
    .maybeSingle();
  if (existing) return;

  // Fetch affiliate to get commission rate
  const { data: aff } = await supabase
    .from("affiliates")
    .select("id, commission_rate")
    .eq("id", order.affiliate_id)
    .maybeSingle();
  if (!aff) return;

  const rate = Number(aff.commission_rate) || 0;
  // Commission base = subtotal after affiliate discount (excluding shipping)
  const base = Math.max(0, (order.subtotal_cents || 0) - (order.affiliate_discount_cents || 0));
  const commission = Math.round(base * (rate / 100));

  await supabase.from("affiliate_referrals").insert({
    affiliate_id: aff.id,
    order_id: order.id,
    order_number: order.order_number,
    customer_email: order.customer_email,
    order_total_cents: order.total_cents || 0,
    commission_cents: commission,
    commission_rate: rate,
    source: order.affiliate_code ? "code" : "link",
    status: "pending",
  });
  console.log(`Affiliate referral created: ${commission} cents for affiliate ${aff.id}`);
}

