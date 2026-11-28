import type { Metadata } from 'next';
import { AddressManager } from '@/components/account/AddressManager';

export const metadata: Metadata = { title: 'My addresses', robots: { index: false } };

export default function AddressesPage() {
  return <AddressManager />;
}
