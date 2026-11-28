'use client';

import { Ban, Check, CheckCircle2, Clock, Info, Truck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { AddressLines } from '@/components/account/AddressCard';
import { ProductVisual } from '@/components/product/ProductVisual';
import { Button } from '@/components/ui/Button';
import { ErrorNotice, Spinner } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { ApiError, errorMessage } from '@/lib/api';
import { formatDateTime, formatPrice } from '@/lib/format';
import { canCancel, canRetryPayment, paymentSummary, PAYMENT_LABEL, STATUS_LABEL, TIMELINE } from '@/lib/order-ui';
import { startPayment } from '@/lib/payment-flow';
import { RZP_KEY_STORAGE } from '@/lib/razorpay';
import { cancelOrder, getOrder } from '@/lib/services/orders';
import type { Order } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

const POLL_MS = 3000;
const POLL_MAX = 10;

export function OrderDetail({ id }: { id: string }) {
  const sp = useSearchParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [polling, setPolling] = useState(sp.get('payment') === 'processing');
  const polls = useRef(0);

  const load = useCallback(async () => {
    try {
      setOrder(await getOrder(id));
      setError('');
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.status === 422)) setNotFound(true);
      else setError(errorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  // Payment taken but we could not confirm it from the browser: poll until the backend
  // (verify endpoint or Razorpay webhook) has marked the order Paid.
  useEffect(() => {
    if (!polling || !order) return;
    if (order.paymentStatus === 'PAID' || polls.current >= POLL_MAX) {
      setPolling(false);
      return;
    }
    const t = setTimeout(async () => {
      polls.current += 1;
      await load();
    }, POLL_MS);
    return () => clearTimeout(t);
  }, [polling, order, load]);

  if (notFound) return <ErrorNotice message="We couldn’t find that order." />;
  if (error && !order) return <ErrorNotice message={error} />;
  if (!order) return <Spinner label="Loading order…" />;

  const doCancel = async () => {
    if (!window.confirm(`Cancel order ${order.orderNumber}? The items go back into stock.`)) return;
    setCancelling(true);
    try {
      setOrder(await cancelOrder(order.id));
      toast.success('Order cancelled');
    } catch (e) {
      toast.error(errorMessage(e));
      void load(); // status may have changed (e.g. payment just arrived)
    } finally {
      setCancelling(false);
    }
  };

  const retryPay = async () => {
    const keyId = (() => {
      try {
        return window.localStorage.getItem(RZP_KEY_STORAGE);
      } catch {
        return null;
      }
    })();
    if (!keyId || !order.razorpayOrderId || !user) return;
    setPaying(true);
    try {
      const outcome = await startPayment({
        order,
        razorpayOrderId: order.razorpayOrderId,
        amountInPaise: Math.round(order.totalAmount * 100),
        currency: 'INR',
        keyId,
        user,
        onFailedAttempt: (m) => toast.error(`Payment failed: ${m}`),
      });
      if (outcome.kind === 'verified') {
        setOrder(outcome.order);
        toast.success('Payment received');
      } else if (outcome.kind === 'processing') {
        polls.current = 0;
        setPolling(true);
      }
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setPaying(false);
    }
  };

  const hasKey = (() => {
    try {
      return !!window.localStorage.getItem(RZP_KEY_STORAGE);
    } catch {
      return false;
    }
  })();

  const awaitingPayment = canRetryPayment(order);
  const placed = sp.get('placed') === '1';

  return (
    <div className="space-y-6">
      <Link href="/orders" className="text-sm text-leaf-700 hover:underline">← All orders</Link>

      {placed && order.status !== 'CANCELLED' && (
        <Banner tone="good" icon={<CheckCircle2 className="h-5 w-5" />}>
          {order.paymentMethod === 'COD'
            ? 'Thank you! Your order is placed. Pay in cash when it arrives.'
            : 'Thank you! Your payment is confirmed and your order is placed.'}
        </Banner>
      )}
      {polling && order.paymentStatus !== 'PAID' && (
        <Banner tone="info" icon={<Clock className="h-5 w-5" />}>
          We’re confirming your payment with Razorpay. This usually takes a few seconds, and your order updates by itself, even if you leave this page.
        </Banner>
      )}
      {!polling && awaitingPayment && (
        <Banner tone="warn" icon={<Info className="h-5 w-5" />}>
          Payment hasn’t been completed. If you already paid, this page will update automatically once Razorpay confirms it. Otherwise you can finish paying below or cancel the order.
        </Banner>
      )}
      {error && <ErrorNotice message={error} />}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">{order.orderNumber}</h2>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <Timeline order={order} />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="rounded-2xl border border-line bg-white">
          <h3 className="border-b border-line px-5 py-4 text-lg font-semibold">Items</h3>
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 px-5 py-4">
                <ProductVisual name={i.productName} imageUrl={null} sizes="56px" className="h-14 w-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{i.productName}</p>
                  <p className="text-sm text-muted">{formatPrice(i.unitPrice)} / {i.unit} × {i.quantity}</p>
                </div>
                <p className="font-medium">{formatPrice(i.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.totalAmount)}</dd></div>
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h3 className="mb-2 text-lg font-semibold">Payment</h3>
            <p className="text-sm">{paymentSummary(order)}</p>
            {order.paidAt && <p className="mt-1 text-xs text-muted">Paid {formatDateTime(order.paidAt)}</p>}
            {order.paymentMethod === 'RAZORPAY' && order.paymentStatus !== 'PENDING' && order.paymentStatus !== 'PAID' && (
              <p className="mt-2 text-sm text-muted">
                {PAYMENT_LABEL[order.paymentStatus]}
                {order.paymentStatus === 'REFUND_PENDING' && '. Refunds usually reach your account in 5–7 working days.'}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h3 className="mb-2 text-lg font-semibold">Delivering to</h3>
            <AddressLines a={order.shippingAddress} />
            {order.notes && <p className="mt-3 text-sm text-muted">Note: {order.notes}</p>}
          </section>

          {(canCancel(order) || (awaitingPayment && hasKey)) && (
            <section className="space-y-3 rounded-2xl border border-line bg-white p-5">
              {awaitingPayment && hasKey && (
                <Button className="w-full" variant="accent" onClick={retryPay} loading={paying}>
                  Complete payment · {formatPrice(order.totalAmount)}
                </Button>
              )}
              {canCancel(order) && (
                <>
                  <Button className="w-full" variant="danger" onClick={doCancel} loading={cancelling}>
                    <Ban className="h-4 w-4" /> Cancel order
                  </Button>
                  <p className="text-xs text-muted">You can cancel until your order is paid and shipped. Cancelled items return to stock.</p>
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Banner({ tone, icon, children }: { tone: 'good' | 'info' | 'warn'; icon: React.ReactNode; children: React.ReactNode }) {
  const cls = { good: 'bg-leaf-100 text-leaf-900', info: 'bg-[#e4eef2] text-[#244a5b]', warn: 'bg-turmeric-soft text-[#6b4a05]' }[tone];
  return (
    <div className={`flex gap-3 rounded-2xl px-4 py-3 text-sm ${cls}`} role="status">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p>{children}</p>
    </div>
  );
}

function Timeline({ order }: { order: Order }) {
  if (order.status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-berry/30 bg-berry-soft px-5 py-4 text-berry">
        <Ban className="h-5 w-5" />
        <p className="text-sm font-medium">
          Cancelled{order.cancelledAt ? ` on ${formatDateTime(order.cancelledAt)}` : ''}.
          {order.paymentMethod === 'RAZORPAY' && order.paymentStatus.startsWith('REFUND') && ` ${PAYMENT_LABEL[order.paymentStatus]}.`}
        </p>
      </div>
    );
  }
  // COD orders skip the "Paid" step until delivery, so we show the same four stages for clarity.
  const current = TIMELINE.indexOf(order.status);
  return (
    <ol className="grid grid-cols-4 gap-2 rounded-2xl border border-line bg-white p-5" aria-label="Order progress">
      {TIMELINE.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="flex flex-col items-center text-center" aria-current={i === current ? 'step' : undefined}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${done ? 'bg-leaf-700 text-white' : 'bg-leaf-100 text-muted'}`}>
              {s === 'SHIPPED' ? <Truck className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            </span>
            <span className={`mt-2 text-xs font-medium sm:text-sm ${done ? 'text-ink' : 'text-muted'}`}>{STATUS_LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}
