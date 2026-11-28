import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AccountNav } from '@/components/account/AccountNav';
import { RequireAuth } from '@/components/RequireAuth';

export const metadata: Metadata = { title: 'My account', robots: { index: false } };

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-page py-10">
      <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">My account</h1>
      <RequireAuth>
        <AccountNav />
        {children}
      </RequireAuth>
    </div>
  );
}
