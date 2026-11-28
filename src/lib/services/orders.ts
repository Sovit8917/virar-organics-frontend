import { get, getPage, post } from '../api';
import type {
  CheckoutResult,
  Order,
  OrderStatus,
  Paginated,
  PaymentMethod,
  VerifyPaymentResult,
} from '../types';

export const checkout = (input: { addressId: string; paymentMethod: PaymentMethod; notes?: string }) =>
  post<CheckoutResult>('/orders/checkout', input);

export const listOrders = (params: { page?: number; limit?: number; status?: OrderStatus } = {}): Promise<Paginated<Order>> =>
  getPage<Order>('/orders', params);

export const getOrder = (id: string) => get<Order>(`/orders/${id}`);
export const cancelOrder = (id: string) => post<Order>(`/orders/${id}/cancel`);

export const verifyRazorpayPayment = (input: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) => post<VerifyPaymentResult>('/payments/razorpay/verify', input);
