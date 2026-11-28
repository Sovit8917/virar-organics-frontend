'use client';

import { Check, Plus, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCart, type CartableProduct } from '@/context/CartContext';
import { QuantityStepper } from './QuantityStepper';

export function AddToCart({
  product,
  withQuantity = false,
  compact = false,
}: {
  product: CartableProduct;
  withQuantity?: boolean;
  compact?: boolean;
}) {
  const { addItem, pendingIds, lines } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const remaining = Math.max(0, Math.min(100, product.stock) - inCart);
  const soldOut = product.stock <= 0 || !product.isActive;
  const busy = pendingIds.has(product.id);

  if (soldOut) {
    return (
      <Button disabled variant="outline" size={compact ? 'sm' : 'lg'} className={compact ? 'text-xs' : 'w-full'}>
        Sold out
      </Button>
    );
  }

  const handle = async () => {
    const ok = await addItem(product, withQuantity ? qty : 1);
    if (ok) {
      setAdded(true);
      setQty(1);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  if (compact) {
    return (
      <Button
        onClick={handle}
        loading={busy}
        disabled={remaining <= 0}
        variant="primary"
        size="sm"
        className="w-10 !px-0"
        aria-label={remaining <= 0 ? 'Maximum in cart' : `Add ${product.name} to cart`}
      >
        {!busy && (added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />)}
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {withQuantity && remaining > 0 && (
        <div className="flex items-center gap-3">
          <QuantityStepper value={qty} max={remaining} onChange={setQty} disabled={busy} />
          {inCart > 0 && (
            <Link href="/cart" className="text-sm text-leaf-700 underline-offset-2 hover:underline">
              {inCart} in your cart
            </Link>
          )}
        </div>
      )}
      <Button onClick={handle} loading={busy} disabled={remaining <= 0} variant={withQuantity ? 'accent' : 'primary'} size="lg" className="w-full">
        {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
        {remaining <= 0 ? 'Maximum in cart' : added ? 'Added' : 'Add to cart'}
      </Button>
    </div>
  );
}
