'use client';

import { ChevronRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EmptyState, ErrorNotice, Spinner } from '@/components/ui/misc';
import { Button } from '@/components/ui/Button';
import { errorMessage } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { paymentSummary } from '@/lib/order-ui';
import { listOrders } from '@/lib/services/orders';
import type { Meta, Order } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

export function OrdersList() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    listOrders({ page: 1, limit: 10 })
      .then((r) => {
        setOrders(r.items);
        setMeta(r.meta);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const more = async () => {
    if (!meta) return;
    setLoadingMore(true);
    try {
      const r = await listOrders({ page: meta.page + 1, limit: 10 });
      setOrders((prev) => [...(prev ?? []), ...r.items]);
      setMeta(r.meta);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoadingMore(false);
    }
  };

  if (error && !orders) return <ErrorNotice message={error} />;
  if (!orders || !meta) return <Spinner label="Loading your orders…" />;
  if (orders.length === 0) {
    return (
      <EmptyState icon={<Package className="h-6 w-6" />} title="No orders yet" text="When you place an order it will show up here, with live status." actionHref="/products" actionLabel="Start shopping" />
    );
  }

  return (
    <div>
      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/orders/${o.id}`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-shadow hover:shadow-md sm:p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display text-lg font-semibold">{o.orderNumber}</span>
                  <StatusBadge status={o.status} />
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} items · {paymentSummary(o)}
                </p>
                <p className="mt-1 truncate text-sm">{o.items.map((i) => i.productName).join(', ')}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatPrice(o.totalAmount)}</p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {meta.page < meta.totalPages && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={more} loading={loadingMore}>Load older orders</Button>
        </div>
      )}
    </div>
  );
}
