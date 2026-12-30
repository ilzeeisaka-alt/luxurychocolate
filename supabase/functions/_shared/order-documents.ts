import { sendTemplateEmail } from './transactional-email-templates/send-email.ts';
import { canSendOrderDocuments } from './order-document-access.ts';
import { sendOrderNotifications } from './order-notifications.ts';

export async function sendOrderDocuments(db: any, orderId: string, requesterId?: string, event = 'confirmed') {
  const { data: order, error } = await db.from('orders').select('*,order_items(*)').eq('id', orderId).maybeSingle();
  if (error || !order || !canSendOrderDocuments(requesterId, order.user_id, Boolean(requesterId))) throw new Error('Order not available');
  if (!order.order_items?.length) throw new Error('Order is incomplete');
  const adminSend = sendOrderNotifications(order, sendTemplateEmail);
  const invoiceType = ['pending', 'cancelled'].includes(order.status) ? 'proforma' : 'invoice';
  const customerSend = order.customer_email ? sendTemplateEmail('order-documents', order.customer_email, {
    templateData: {
      orderNumber: order.order_number,
      customerName: order.customer_name,
      total: new Intl.NumberFormat('lv-LV', { style: 'currency', currency: order.currency }).format(order.total_cents / 100),
      items: order.order_items,
      invoiceUrl: `https://luxurychocolate.lv/account/orders/${order.id}?type=${invoiceType}`,
      visualizationUrl: `https://luxurychocolate.lv/account/orders/${order.id}?type=visualization`,
    },
    idempotencyKey: `order-documents-${event}-${order.id}`,
  }) : Promise.resolve({ sent: false, reason: 'missing_customer_email' });
  const [admin, customer] = await Promise.allSettled([adminSend, customerSend]);
  if (admin.status === 'rejected') throw admin.reason;
  if (customer.status === 'rejected') throw customer.reason;
  return customer.value;
}
