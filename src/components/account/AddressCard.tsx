import { MapPin } from 'lucide-react';
import type { Address, ShippingAddress } from '@/lib/types';

export function AddressLines({ a }: { a: Address | ShippingAddress }) {
  return (
    <address className="text-sm not-italic leading-relaxed">
      <span className="font-medium">{a.fullName}</span>
      <br />
      {a.addressLine1}
      {a.addressLine2 ? `, ${a.addressLine2}` : ''}
      <br />
      {a.city}, {a.state} {a.postalCode}
      <br />
      {a.country} · {a.phone}
    </address>
  );
}

export function AddressTitle({ a }: { a: Address }) {
  return (
    <span className="flex items-center gap-2 font-medium">
      <MapPin className="h-4 w-4 text-leaf-600" aria-hidden />
      {a.label || 'Address'}
      {a.isDefault && <span className="rounded-md bg-leaf-100 px-2 py-0.5 text-xs text-leaf-700">Default</span>}
    </span>
  );
}
