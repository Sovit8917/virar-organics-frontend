import type { Order, OrderStatus, PaymentStatus } from './types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  PAID: 'Paid',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: 'bg-turmeric-soft text-[#8a5f06]',
  PAID: 'bg-[#e4eef2] text-[#2f6277]',
  SHIPPED: 'bg-[#e9e6f3] text-[#4b3f87]',
  DELIVERED: 'bg-leaf-100 text-leaf-700',
  CANCELLED: 'bg-berry-soft text-berry',
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  PENDING: 'Awaiting payment',
  PAID: 'Payment received',
  FAILED: 'Payment failed',
  REFUND_PENDING: 'Refund in progress',
  REFUNDED: 'Refunded',
  REFUND_FAILED: 'Refund needs attention',
};

export const paymentSummary = (o: Pick<Order, 'paymentMethod' | 'paymentStatus' | 'status'>) => {
  if (o.paymentMethod === 'COD') {
    return o.status === 'DELIVERED' ? 'Cash on delivery · collected' : 'Cash on delivery';
  }
  return `Razorpay · ${PAYMENT_LABEL[o.paymentStatus]}`;
};

export const TIMELINE: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];

/** Customers can cancel only while the order is still PENDING (backend rule). */
export const canCancel = (o: Pick<Order, 'status'>) => o.status === 'PENDING';

export const canRetryPayment = (o: Order) =>
  o.paymentMethod === 'RAZORPAY' &&
  o.status === 'PENDING' &&
  (o.paymentStatus === 'PENDING' || o.paymentStatus === 'FAILED') &&
  !!o.razorpayOrderId;
