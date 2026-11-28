// Loads Razorpay Standard Checkout (checkout.js) on demand. The key id, amount and
// Razorpay order id all come from the backend's /orders/checkout response.

export interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (r: { error: { description: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading: Promise<boolean> | null = null;

export function loadRazorpay(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  loading ??= new Promise<boolean>((resolve) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      loading = null;
      resolve(false);
    };
    document.body.appendChild(s);
  });
  return loading;
}

export const RZP_KEY_STORAGE = 'vo_rzp_key';

export async function openRazorpay(
  options: Omit<RazorpayOptions, 'handler' | 'modal'>,
  callbacks: {
    onSuccess: (r: RazorpaySuccess) => void;
    onDismiss: () => void;
    onFailed: (message: string) => void;
  },
): Promise<void> {
  const ready = await loadRazorpay();
  if (!ready || !window.Razorpay) throw new Error('Could not load the payment window. Check your connection.');
  try {
    window.localStorage.setItem(RZP_KEY_STORAGE, options.key);
  } catch {
    /* storage unavailable – retry-payment from order page just won't be offered */
  }
  const rzp = new window.Razorpay({
    ...options,
    handler: callbacks.onSuccess,
    modal: { ondismiss: callbacks.onDismiss },
  });
  rzp.on('payment.failed', (r) => callbacks.onFailed(r.error.description));
  rzp.open();
}
