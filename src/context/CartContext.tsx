'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import toast from 'react-hot-toast';
import { errorMessage } from '@/lib/api';
import {
  addCartItem,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '@/lib/services/cart';
import type { CartLine, Product } from '@/lib/types';
import { useAuth } from './AuthContext';

const GUEST_KEY = 'vo_guest_cart';
const MAX_QTY = 100; // backend cap per cart item

export type CartableProduct = Pick<
  Product,
  'id' | 'name' | 'slug' | 'sku' | 'unit' | 'price' | 'stock' | 'imageUrl' | 'isActive' | 'inStock' | 'stockStatus'
> & { category?: { slug: string } };

interface CartContextValue {
  lines: CartLine[];
  totalQuantity: number;
  subtotal: number;
  loading: boolean;
  pendingIds: ReadonlySet<string>;
  addItem: (product: CartableProduct, quantity: number) => Promise<boolean>;
  setQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
  /** Called after checkout – the backend already emptied the server cart. */
  resetAfterCheckout: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const readGuest = (): CartLine[] => {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
};
const writeGuest = (lines: CartLine[]) => {
  try {
    if (lines.length) window.localStorage.setItem(GUEST_KEY, JSON.stringify(lines));
    else window.localStorage.removeItem(GUEST_KEY);
  } catch {
    /* ignore */
  }
};

const round2 = (n: number) => Number(n.toFixed(2));

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const syncedFor = useRef<string | null>(null);

  const mark = (id: string, on: boolean) =>
    setPending((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const loadServer = useCallback(async () => {
    const cart = await fetchCart();
    setLines(cart.items);
  }, []);

  // React to auth changes: guests use local storage, signed-in users use the real cart API.
  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'guest') {
      syncedFor.current = null;
      setLines(readGuest());
      setLoading(false);
      return;
    }

    if (!user || syncedFor.current === user.id) return;
    syncedFor.current = user.id;
    let cancelled = false;

    (async () => {
      setLoading(true);
      // Take the guest cart and clear it immediately so it can never be merged twice.
      const guest = readGuest();
      writeGuest([]);
      const failed: string[] = [];
      for (const line of guest) {
        try {
          await addCartItem(line.productId, line.quantity);
        } catch {
          failed.push(line.product.name);
        }
      }
      try {
        await loadServer();
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, 'Could not load your cart.'));
      }
      if (!cancelled) {
        if (guest.length && failed.length < guest.length) toast.success('Your saved items are in your cart.');
        if (failed.length) toast.error(`Couldn't add: ${failed.join(', ')} (out of stock or unavailable).`);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, user, loadServer]);

  const addItem = useCallback(
    async (product: CartableProduct, quantity: number) => {
      const existing = lines.find((l) => l.productId === product.id);
      const next = (existing?.quantity ?? 0) + quantity;
      if (next > MAX_QTY) {
        toast.error(`You can add up to ${MAX_QTY} of an item. For more, send a bulk enquiry.`);
        return false;
      }
      mark(product.id, true);
      try {
        if (status === 'authenticated') {
          const cart = await addCartItem(product.id, quantity);
          setLines(cart.items);
        } else {
          if (next > product.stock) {
            toast.error(`Only ${product.stock} available.`);
            return false;
          }
          const unitPrice = product.price;
          const line: CartLine = {
            id: product.id,
            productId: product.id,
            quantity: next,
            unitPrice,
            lineTotal: round2(unitPrice * next),
            product: {
              id: product.id,
              name: product.name,
              slug: product.slug,
              sku: product.sku,
              unit: product.unit,
              price: unitPrice,
              stock: product.stock,
              imageUrl: product.imageUrl,
              isActive: product.isActive,
              inStock: product.inStock,
              stockStatus: product.stockStatus,
              categorySlug: product.category?.slug,
            },
          };
          const updated = existing
            ? lines.map((l) => (l.productId === product.id ? line : l))
            : [...lines, line];
          setLines(updated);
          writeGuest(updated);
        }
        toast.success(`${product.name} added to cart`);
        return true;
      } catch (err) {
        toast.error(errorMessage(err));
        return false;
      } finally {
        mark(product.id, false);
      }
    },
    [lines, status],
  );

  const setQuantity = useCallback(
    async (productId: string, quantity: number) => {
      mark(productId, true);
      try {
        if (status === 'authenticated') {
          const cart = await updateCartItem(productId, quantity);
          setLines(cart.items);
        } else {
          const updated =
            quantity <= 0
              ? lines.filter((l) => l.productId !== productId)
              : lines.map((l) =>
                  l.productId === productId
                    ? { ...l, quantity, lineTotal: round2(l.unitPrice * quantity) }
                    : l,
                );
          setLines(updated);
          writeGuest(updated);
        }
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        mark(productId, false);
      }
    },
    [lines, status],
  );

  const removeItem = useCallback(
    async (productId: string) => {
      mark(productId, true);
      try {
        if (status === 'authenticated') {
          const cart = await removeCartItem(productId);
          setLines(cart.items);
        } else {
          const updated = lines.filter((l) => l.productId !== productId);
          setLines(updated);
          writeGuest(updated);
        }
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        mark(productId, false);
      }
    },
    [lines, status],
  );

  const refresh = useCallback(async () => {
    if (status !== 'authenticated') return;
    try {
      await loadServer();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }, [status, loadServer]);

  const resetAfterCheckout = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totalQuantity: lines.reduce((s, l) => s + l.quantity, 0),
      subtotal: round2(lines.reduce((s, l) => s + l.lineTotal, 0)),
      loading,
      pendingIds: pending,
      addItem,
      setQuantity,
      removeItem,
      refresh,
      resetAfterCheckout,
    }),
    [lines, loading, pending, addItem, setQuantity, removeItem, refresh, resetAfterCheckout],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
