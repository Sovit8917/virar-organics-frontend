import { openRazorpay } from './razorpay';
import { verifyRazorpayPayment } from './services/orders';
import type { AuthUser, Order } from './types';

export type PaymentOutcome =
  | { kind: 'verified'; order: Order }
  /** Paid at Razorpay but our verify call failed (network etc.). The webhook will still mark it Paid. */
  | { kind: 'processing' }
  | { kind: 'dismissed' };

/**
 * Opens Razorpay Checkout for an existing PENDING order and, on success, asks the backend to
 * verify the signature. We never mark anything paid on the client – only the server does,
 * either through /payments/razorpay/verify or the Razorpay webhook (whichever lands first).
 */
export function startPayment(params: {
  order: Order;
  razorpayOrderId: string;
  amountInPaise: number;
  currency: string;
  keyId: string;
  user: Pick<AuthUser, 'name' | 'email' | 'phone'>;
  onFailedAttempt: (message: string) => void;
}): Promise<PaymentOutcome> {
  const { order, razorpayOrderId, amountInPaise, currency, keyId, user, onFailedAttempt } = params;
  return new Promise<PaymentOutcome>((resolve, reject) => {
    let settled = false;
    const finish = (o: PaymentOutcome) => {
      if (!settled) {
        settled = true;
        resolve(o);
      }
    };
    openRazorpay(
      {
        key: keyId,
        amount: amountInPaise,
        currency,
        order_id: razorpayOrderId,
        name: 'Virar Organics',
        description: `Order ${order.orderNumber}`,
        prefill: { name: user.name, email: user.email, contact: user.phone ?? undefined },
        theme: { color: '#2e6b3a' },
      },
      {
        onSuccess: async (r) => {
          try {
            const res = await verifyRazorpayPayment({
              orderId: order.id,
              razorpayOrderId: r.razorpay_order_id,
              razorpayPaymentId: r.razorpay_payment_id,
              razorpaySignature: r.razorpay_signature,
            });
            finish({ kind: 'verified', order: res.order });
          } catch {
            finish({ kind: 'processing' });
          }
        },
        onDismiss: () => finish({ kind: 'dismissed' }),
        onFailed: onFailedAttempt,
      },
    ).catch(reject);
  });
}
