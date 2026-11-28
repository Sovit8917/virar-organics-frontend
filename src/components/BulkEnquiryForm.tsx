'use client';

import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button, LinkButton } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorNotice } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, fieldErrors } from '@/lib/api';
import { submitBulkEnquiry } from '@/lib/services/enquiries';
import type { BulkEnquiryResult } from '@/lib/types';
import { hasErrors, validators, type Errors } from '@/lib/validation';

const OTHER = '__other__';

export function BulkEnquiryForm({
  products,
  preselectedId,
}: {
  products: { id: string; name: string }[];
  preselectedId?: string;
}) {
  const { user } = useAuth();
  const [f, setF] = useState({
    name: '',
    phone: '',
    email: '',
    productId: preselectedId ?? (products.length ? '' : OTHER),
    productName: '',
    quantity: '',
    message: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<BulkEnquiryResult | null>(null);

  // Prefill from the signed-in customer once, without overwriting what they've typed.
  const name = f.name || user?.name || '';
  const email = f.email || user?.email || '';
  const phone = f.phone || user?.phone || '';

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(f.quantity);
    const useOther = f.productId === OTHER;
    const errs: Errors = {
      name: validators.name(name),
      phone: validators.phone(phone),
      email: validators.email(email),
      product: !f.productId ? 'Choose a product' : useOther && f.productName.trim().length < 2 ? 'Enter the product name' : '',
      quantity: !Number.isInteger(qty) || qty < 1 ? 'Enter a whole number, 1 or more' : qty > 100000 ? 'Maximum is 100,000' : '',
    };
    setErrors(errs);
    setFormError('');
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      const res = await submitBulkEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        quantity: qty,
        message: f.message.trim() || undefined,
        ...(useOther ? { product: f.productName.trim() } : { productId: f.productId }),
      });
      setDone(res);
    } catch (err) {
      const server = fieldErrors(err);
      if (Object.keys(server).length) setErrors(server);
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center sm:p-12">
        <CheckCircle2 className="mx-auto h-12 w-12 text-leaf-600" aria-hidden />
        <h2 className="mt-4 text-2xl font-semibold">We’ve got your enquiry</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">
          Our sales team will call or email you about {done.enquiry.quantity.toLocaleString('en-IN')} × {done.enquiry.productName}.
        </p>
        <p className="mt-3 text-xs text-muted">Reference {done.lead.id.slice(0, 8).toUpperCase()}</p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/products">Keep shopping</LinkButton>
          <Button variant="outline" onClick={() => { setDone(null); setF({ ...f, quantity: '', message: '' }); }}>Send another</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8">
      {formError && <ErrorNotice message={formError} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="b-name" label="Your name" autoComplete="name" value={name} onChange={set('name')} error={errors.name} />
        <Input id="b-phone" label="Phone" type="tel" autoComplete="tel" value={phone} onChange={set('phone')} error={errors.phone} />
      </div>
      <Input id="b-email" label="Email" type="email" autoComplete="email" value={email} onChange={set('email')} error={errors.email} />
      <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
        <div className="space-y-5">
          <Select id="b-product" label="Product" value={f.productId} onChange={set('productId')} error={errors.product && f.productId !== OTHER ? errors.product : undefined}>
            <option value="" disabled>Select a product…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
            <option value={OTHER}>Something else…</option>
          </Select>
          {f.productId === OTHER && (
            <Input id="b-pname" label="Product name" value={f.productName} onChange={set('productName')} error={errors.product} />
          )}
        </div>
        <Input id="b-qty" label="Quantity" type="number" min={1} inputMode="numeric" value={f.quantity} onChange={set('quantity')} error={errors.quantity} />
      </div>
      <Textarea id="b-msg" label="Message (optional)" maxLength={2000} value={f.message} onChange={set('message')} placeholder="Delivery location, how often you’ll need it, target price…" />
      <Button type="submit" size="lg" loading={busy}>Send enquiry</Button>
      <p className="text-xs text-muted">
        Want to order a small quantity? <Link href="/products" className="text-leaf-700 underline">Shop online</Link> instead.
      </p>
    </form>
  );
}
