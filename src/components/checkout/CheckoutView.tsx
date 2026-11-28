'use client';

import { Banknote, CreditCard, Plus, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { AddressForm } from '@/components/account/AddressForm';
import { AddressLines, AddressTitle } from '@/components/account/AddressCard';
import { lineIssue } from '@/components/cart/CartView';
import { ProductVisual } from '@/components/product/ProductVisual';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Field';
import { EmptyState, ErrorNotice, Spinner } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { errorMessage } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { startPayment } from '@/lib/payment-flow';
import { createAddress, listAddresses } from '@/lib/services/addresses';
import { checkout } from '@/lib/services/orders';
import type { Address, PaymentMethod } from '@/lib/types';

export function CheckoutView() {
  const { user } = useAuth();
  const { lines, subtotal, loading: cartLoading, resetAfterCheckout, refresh } = useCart();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [addressId, setAddressId] = useState('');
  const [adding, setAdding] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>('RAZORPAY');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const submitted = useRef(false); // hard guard against double-clicks creating two orders
  const redirecting = useRef(false);

  useEffect(() => {
    listAddresses()
      .then((list) => {
        setAddresses(list);
        setAddressId((list.find((a) => a.isDefault) ?? list[0])?.id ?? '');
        if (list.length === 0) setAdding(true);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (cartLoading || addresses === null) {
    return error ? <ErrorNotice message={error} /> : <Spinner label="Preparing checkout…" />;
  }

  if (lines.length === 0 && !redirecting.current) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Your cart is empty"
        text="Add something to your cart before checking out."
        actionHref="/products"
        actionLabel="Browse products"
      />
    );
  }

  const blocked = lines.some((l) => lineIssue(l));

  const place = async () => {
    if (submitted.current || !user) return;
    if (!addressId) {
      toast.error('Choose a delivery address first.');
      return;
    }
    submitted.current = true;
    setPlacing(true);
    setError('');
    try {
      const res = await checkout({ addressId, paymentMethod: method, notes: notes.trim() || undefined });
      redirecting.current = true;
      resetAfterCheckout(); // backend cleared the cart in the same transaction

      if (method === 'COD' || !res.razorpay) {
        router.replace(`/orders/${res.order.id}?placed=1`);
        return;
      }

      const outcome = await startPayment({
        order: res.order,
        razorpayOrderId: res.razorpay.orderId,
        amountInPaise: res.razorpay.amount,
        currency: res.razorpay.currency,
        keyId: res.razorpay.keyId,
        user,
        onFailedAttempt: (m) => toast.error(`Payment failed: ${m}. You can try again.`),
      });
      if (outcome.kind === 'verified') router.replace(`/orders/${res.order.id}?placed=1`);
      else if (outcome.kind === 'processing') router.replace(`/orders/${res.order.id}?payment=processing`);
      else router.replace(`/orders/${res.order.id}?payment=pending`);
    } catch (e) {
      if (redirecting.current) {
        // Order exists but the payment window could not open – let the customer retry from the order page.
        toast.error(errorMessage(e));
        return;
      }
      submitted.current = false;
      setPlacing(false);
      const msg = errorMessage(e);
      setError(msg);
      toast.error(msg);
      void refresh(); // stock may have changed – show the latest numbers
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-8">
        {error && <ErrorNotice message={error} />}

        <section aria-labelledby="addr-h">
          <h2 id="addr-h" className="mb-4 text-xl font-semibold">1. Delivery address</h2>
          {adding ? (
            <div className="rounded-2xl border border-line bg-white p-5">
              <AddressForm
                submitLabel="Save and use this address"
                onCancel={addresses.length ? () => setAdding(false) : undefined}
                onSubmit={async (input) => {
                  const created = await createAddress(input);
                  const list = await listAddresses();
                  setAddresses(list);
                  setAddressId(created.id);
                  setAdding(false);
                  toast.success('Address saved');
                }}
              />
            </div>
          ) : (
            <>
              <div role="radiogroup" aria-labelledby="addr-h" className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <label
                    key={a.id}
                    className={`cursor-pointer rounded-2xl border-2 bg-white p-4 ${addressId === a.id ? 'border-leaf-700' : 'border-line hover:border-leaf-200'}`}
                  >
                    <input type="radio" name="address" className="sr-only" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                    <AddressTitle a={a} />
                    <div className="mt-2"><AddressLines a={a} /></div>
                  </label>
                ))}
              </div>
              <Button variant="ghost" size="sm" className="mt-3" onClick={() => setAdding(true)}>
                <Plus className="h-4 w-4" /> Add a new address
              </Button>
            </>
          )}
        </section>

        <section aria-labelledby="pay-h">
          <h2 id="pay-h" className="mb-4 text-xl font-semibold">2. Payment</h2>
          <div role="radiogroup" aria-labelledby="pay-h" className="grid gap-3 sm:grid-cols-2">
            {([
              { v: 'RAZORPAY', icon: CreditCard, title: 'Pay online', text: 'UPI, cards, netbanking and wallets via Razorpay.' },
              { v: 'COD', icon: Banknote, title: 'Cash on delivery', text: 'Pay in cash when your order arrives.' },
            ] as const).map((o) => (
              <label
                key={o.v}
                className={`flex cursor-pointer gap-3 rounded-2xl border-2 bg-white p-4 ${method === o.v ? 'border-leaf-700' : 'border-line hover:border-leaf-200'}`}
              >
                <input type="radio" name="method" className="sr-only" checked={method === o.v} onChange={() => setMethod(o.v)} />
                <o.icon className="mt-0.5 h-5 w-5 shrink-0 text-leaf-600" aria-hidden />
                <span>
                  <span className="block font-medium">{o.title}</span>
                  <span className="text-sm text-muted">{o.text}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section>
          <Textarea id="notes" label="Delivery notes (optional)" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Landmark, preferred time, gate code…" />
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-24">
        <h2 className="text-xl font-semibold">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-3 text-sm">
              <ProductVisual name={l.product.name} categorySlug={l.product.categorySlug} imageUrl={l.product.imageUrl} sizes="48px" className="h-12 w-12 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{l.product.name}</span>
                <span className="text-muted">Qty {l.quantity}</span>
                {lineIssue(l) && <span className="block text-berry">{lineIssue(l)}</span>}
              </span>
              <span>{formatPrice(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="my-4 flex justify-between border-t border-line pt-4 text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {blocked && (
          <p className="mb-3 text-sm text-berry" role="alert">
            Some items need attention. <Link href="/cart" className="underline">Review your cart</Link>.
          </p>
        )}
        <Button size="lg" className="w-full" onClick={place} loading={placing} disabled={blocked || adding}>
          {method === 'RAZORPAY' ? `Pay ${formatPrice(subtotal)}` : 'Place order'}
        </Button>
        <p className="mt-3 text-center text-xs text-muted">
          Stock is reserved when you place the order.
        </p>
      </aside>
    </div>
  );
}
