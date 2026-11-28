import type { Metadata } from 'next';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { RequireAuth } from '@/components/RequireAuth';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-semibold sm:text-4xl">Checkout</h1>
      <RequireAuth>
        <CheckoutView />
      </RequireAuth>
    </div>
  );
}
