'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/account', label: 'Profile' },
  { href: '/account/addresses', label: 'Addresses' },
  { href: '/orders', label: 'Orders' },
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Account" className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={path === t.href ? 'page' : undefined}
          className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
            path === t.href ? 'border-leaf-700 text-leaf-700' : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
