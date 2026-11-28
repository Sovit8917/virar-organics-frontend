// Types mirror the real backend responses (see virar-organics-backend-main/src/services/*).

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'RAZORPAY' | 'COD';
export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'REFUND_FAILED';

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: Meta;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  productCount: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  unit: string;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  categoryId: string;
  category: { id: string; name: string; slug: string; isActive: boolean };
  inStock: boolean;
  stockStatus: StockStatus;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  role: { id: string; name: string };
  permissions: string[];
  createdAt: string;
}

export interface AuthResult {
  user: AuthUser;
  token: string;
}

export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  unit: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  inStock: boolean;
  stockStatus: StockStatus;
  /** Only present on locally stored (guest) lines, used to colour the placeholder visual. */
  categorySlug?: string;
}

export interface CartLine {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product: CartProduct;
}

export interface Cart {
  id: string | null;
  items: CartLine[];
  summary: { itemCount: number; totalQuantity: number; subtotal: number };
}

export interface Address {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, 'id'>;

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type ShippingAddress = Omit<Address, 'id' | 'isDefault'>;

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  notes: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  refundedAt: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutResult {
  order: Order;
  razorpay?: { orderId: string; amount: number; currency: string; keyId: string };
}

export interface VerifyPaymentResult {
  verified: boolean;
  alreadyProcessed: boolean;
  refundInitiated?: boolean;
  duplicateCaptureRefundInitiated?: boolean;
  order: Order;
}

export interface BulkEnquiryInput {
  name: string;
  phone: string;
  email: string;
  productId?: string;
  product?: string;
  quantity: number;
  message?: string;
}

export interface BulkEnquiryResult {
  enquiry: { id: string; productName: string; quantity: number };
  lead: { id: string; status: string; createdAt: string };
}
