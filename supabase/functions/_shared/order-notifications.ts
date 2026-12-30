export const ORDER_NOTIFICATION_RECIPIENTS = ['info@luxurychocolate.lv', 'ilze.eisaka@gmail.com'] as const;

export function paymentIsSettled(session: { payment_status?: string }) {
  return session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
}

export function checkoutShipping(session: any) {
  return session.collected_information?.shipping_details ?? session.shipping_details ?? session.shipping;
}

// Run every recipient independently; a failed customer send must not hide an order from staff.
// Stable per-order keys let a Stripe retry finish missing sends without duplicating successful ones.
export async function sendOrderNotifications(order: any, send: (name: string, to: string, options: any) => Promise<any>) {
  const stage = order.status === 'pending' ? 'confirmed' : 'paid';
  const results = await Promise.allSettled(ORDER_NOTIFICATION_RECIPIENTS.map((to) => send(
    to === ORDER_NOTIFICATION_RECIPIENTS[0] ? 'order-admin-info' : 'order-admin-ilze', to, {
      templateData: { order, stage },
      replyTo: order.customer_email || undefined,
      idempotencyKey: `order-admin-${stage}-${order.id}-${to === ORDER_NOTIFICATION_RECIPIENTS[0] ? 'info' : 'ilze'}`,
    },
  )));
  const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
  if (failed.length) throw new Error(`Order notification failed: ${failed.map(r => r.reason instanceof Error ? r.reason.message : String(r.reason)).join('; ')}`);
  for (const result of results) {
    if (result.status === 'fulfilled' && !result.value.sent) console.error('Order notification not sent:', result.value.reason);
  }
}