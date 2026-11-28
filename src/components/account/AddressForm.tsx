'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { ErrorNotice } from '@/components/ui/misc';
import { errorMessage, fieldErrors } from '@/lib/api';
import type { Address, AddressInput } from '@/lib/types';
import { hasErrors, validators, type Errors } from '@/lib/validation';

export function AddressForm({
  initial,
  submitLabel = 'Save address',
  onSubmit,
  onCancel,
}: {
  initial?: Address;
  submitLabel?: string;
  onSubmit: (input: AddressInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [f, setF] = useState({
    label: initial?.label ?? '',
    fullName: initial?.fullName ?? '',
    phone: initial?.phone ?? '',
    addressLine1: initial?.addressLine1 ?? '',
    addressLine2: initial?.addressLine2 ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    postalCode: initial?.postalCode ?? '',
    country: initial?.country ?? 'India',
    isDefault: initial?.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const min = (v: string, n: number, msg: string) => (v.trim().length < n ? msg : '');
    const errs: Errors = {
      fullName: validators.name(f.fullName),
      phone: validators.phone(f.phone),
      addressLine1: min(f.addressLine1, 3, 'Enter your street address'),
      city: min(f.city, 2, 'Enter your city'),
      state: min(f.state, 2, 'Enter your state'),
      postalCode: !/^[A-Za-z0-9\s-]{4,12}$/.test(f.postalCode.trim()) ? 'Enter a valid postal code' : '',
      country: min(f.country, 2, 'Enter your country'),
    };
    setErrors(errs);
    setFormError('');
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await onSubmit({
        label: f.label.trim() || null,
        fullName: f.fullName.trim(),
        phone: f.phone.trim(),
        addressLine1: f.addressLine1.trim(),
        addressLine2: f.addressLine2.trim() || null,
        city: f.city.trim(),
        state: f.state.trim(),
        postalCode: f.postalCode.trim(),
        country: f.country.trim(),
        isDefault: f.isDefault,
      });
    } catch (err) {
      const server = fieldErrors(err);
      if (Object.keys(server).length) setErrors(server);
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {formError && <ErrorNotice message={formError} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="a-name" label="Full name" autoComplete="name" value={f.fullName} onChange={set('fullName')} error={errors.fullName} />
        <Input id="a-phone" label="Phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} error={errors.phone} />
      </div>
      <Input id="a-l1" label="Address line 1" autoComplete="address-line1" value={f.addressLine1} onChange={set('addressLine1')} error={errors.addressLine1} />
      <Input id="a-l2" label="Address line 2 (optional)" autoComplete="address-line2" value={f.addressLine2} onChange={set('addressLine2')} error={errors.addressLine2} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="a-city" label="City" autoComplete="address-level2" value={f.city} onChange={set('city')} error={errors.city} />
        <Input id="a-state" label="State" autoComplete="address-level1" value={f.state} onChange={set('state')} error={errors.state} />
        <Input id="a-pin" label="Postal code" autoComplete="postal-code" inputMode="numeric" value={f.postalCode} onChange={set('postalCode')} error={errors.postalCode} />
        <Input id="a-country" label="Country" autoComplete="country-name" value={f.country} onChange={set('country')} error={errors.country} />
      </div>
      <Input id="a-label" label="Label (optional)" placeholder="Home, Office…" value={f.label} onChange={set('label')} error={errors.label} />
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-leaf-700" checked={f.isDefault} onChange={(e) => setF({ ...f, isDefault: e.target.checked })} />
        Use as my default address
      </label>
      <div className="flex gap-3">
        <Button type="submit" loading={busy}>{submitLabel}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
