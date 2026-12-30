import { describe, expect, it, vi } from 'vitest';
import { checkoutShipping, paymentIsSettled, sendOrderNotifications } from '../../supabase/functions/_shared/order-notifications';

describe('Order notifications', () => {
  const order = { id: 'order-1', status: 'paid', customer_email: 'buyer@example.com' };
  it('notifies both Ilze inboxes for an order', async () => {
    const send = vi.fn().mockResolvedValue({ sent: true });
    await sendOrderNotifications(order, send);
    expect(send.mock.calls.map(c => c[1])).toEqual(['info@luxurychocolate.lv', 'ilze.eisaka@gmail.com']);
  });
  it('still attempts the second inbox when the first fails and requests retry', async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error('temporary mail failure')).mockResolvedValueOnce({ sent: true });
    await expect(sendOrderNotifications(order, send)).rejects.toThrow('temporary mail failure');
    expect(send).toHaveBeenCalledTimes(2);
  });
  it('uses stable keys on payment retries and distinct keys for confirmation and payment', async () => {
    const send = vi.fn().mockResolvedValue({ sent: true });
    await sendOrderNotifications(order, send);
    await sendOrderNotifications(order, send);
    await sendOrderNotifications({ ...order, status: 'pending' }, send);
    expect(send.mock.calls[0][2].idempotencyKey).toBe(send.mock.calls[2][2].idempotencyKey);
    expect(send.mock.calls[0][2].idempotencyKey).not.toBe(send.mock.calls[4][2].idempotencyKey);
  });
  it('does not treat incomplete or delayed payments as paid', () => {
    expect(paymentIsSettled({ payment_status: 'unpaid' })).toBe(false);
    expect(paymentIsSettled({})).toBe(false);
    expect(paymentIsSettled({ payment_status: 'paid' })).toBe(true);
    expect(paymentIsSettled({ payment_status: 'no_payment_required' })).toBe(true);
  });
  it('reads current Stripe shipping details without expanding ordinary fields', () => {
    expect(checkoutShipping({ collected_information: { shipping_details: { address: 'venue' } } })).toEqual({ address: 'venue' });
    expect(checkoutShipping({ shipping_details: { address: 'legacy venue' } })).toEqual({ address: 'legacy venue' });
  });
});