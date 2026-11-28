'use client';

import { AlertTriangle, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProductVisual } from '@/components/product/ProductVisual';
import { QuantityStepper } from '@/components/product/QuantityStepper';
import { LinkButton, Button } from '@/components/ui/Button';
import { EmptyState, Spinner } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import type { CartLine } from '@/lib/types';

export function lineIssue(l: CartLine): string | null {
  if (!l.product.isActive) return 'No longer available';
  if (l.product.stock <= 0) return 'Out of stock';
  if (l.quantity > l.product.stock) return `Only ${l.product.stock} left`;
  return null;
}

export function CartView() {
  const { lines, subtotal, totalQuantity, loading, pendingIds, setQuantity, removeItem } = useCart();
  const { status } = useAuth();
  const router = useRouter();

  if (loading || status === 'loading') return <Spinner label="Loading your cart…" />;
  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Your cart is empty"
        text="Add a few things you like and they’ll wait for you here."
        actionHref="/products"
        actionLabel="Start shopping"
      />
    );
  }

  const blocked = lines.some((l) => lineIssue(l));
  const goCheckout = () => router.push(status === 'authenticated' ? '/checkout' : '/login?next=/checkout');

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
        {lines.map((l) => {
          const issue = lineIssue(l);
          const busy = pendingIds.has(l.productId);
          return (
            <li key={l.productId} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/products/${l.product.slug}`} className="shrink-0">
                <ProductVisual name={l.product.name} categorySlug={l.product.categorySlug} imageUrl={l.product.imageUrl} sizes="96px" className="h-20 w-20 rounded-xl sm:h-24 sm:w-24" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link href={`/products/${l.product.slug}`} className="font-display text-lg font-semibold leading-snug hover:text-leaf-600">
                      {l.product.name}
                    </Link>
                    <p className="text-sm text-muted">{formatPrice(l.unitPrice)} / {l.product.unit}</p>
                  </div>
                  <p className="font-semibold">{formatPrice(l.lineTotal)}</p>
                </div>
                {issue && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-berry" role="alert">
                    <AlertTriangle className="h-4 w-4" /> {issue}. Update the quantity or remove it to continue.
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <QuantityStepper
                    value={l.quantity}
                    max={Math.min(100, Math.max(l.product.stock, l.quantity))}
                    onChange={(n) => setQuantity(l.productId, n)}
                    disabled={busy}
                    label={`Quantity of ${l.product.name}`}
                  />
                  <button
                    onClick={() => removeItem(l.productId)}
                    disabled={busy}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-berry-soft hover:text-berry disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-24">
        <h2 className="text-xl font-semibold">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Items ({totalQuantity})</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>Included</dd></div>
        </dl>
        <div className="my-4 flex justify-between border-t border-line pt-4 text-lg font-semibold">
          <span>Total</span><span>{formatPrice(subtotal)}</span>
        </div>
        <Button size="lg" className="w-full" onClick={goCheckout} disabled={blocked}>
          {status === 'authenticated' ? 'Proceed to checkout' : 'Sign in to checkout'}
        </Button>
        {status !== 'authenticated' && (
          <p className="mt-3 text-center text-xs text-muted">Your cart is saved and will follow you when you sign in.</p>
        )}
        <LinkButton href="/products" variant="ghost" className="mt-2 w-full">Continue shopping</LinkButton>
      </aside>
    </div>
  );
}
