'use client';

import { LogOut, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { Logo } from './Logo';

interface NavCategory {
  id: string;
  name: string;
  slug: string;
}

const NAV = [
  { href: '/products', label: 'Shop' },
  { href: '/categories', label: 'Categories' },
  { href: '/bulk-enquiry', label: 'Bulk orders' },
];

export function Header({ categories }: { categories: NavCategory[] }) {
  const { user, status, logout } = useAuth();
  const { totalQuantity, subtotal } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('search') ?? '').trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setOpen(false);
  };

  const searchForm = (id: string) => (
    <form onSubmit={onSearch} role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id={id}
        name="search"
        type="search"
        placeholder="Search products"
        className="h-11 w-full rounded-full bg-paper pl-11 pr-4 text-sm placeholder:text-muted focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf-200"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page flex h-[4.5rem] items-center gap-3 sm:gap-4">
        <button
          className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Logo />

        <nav className="ml-6 hidden items-center rounded-full bg-paper p-1 lg:flex" aria-label="Main">
          {NAV.map((n) => {
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-white text-ink shadow-sm' : 'text-ink/65 hover:text-ink'
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden w-full max-w-xs lg:block">{searchForm('search-desktop')}</div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {status === 'authenticated' && user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenu((v) => !v)}
                className="grid h-11 w-11 place-items-center rounded-full bg-leaf-100 text-sm font-semibold text-leaf-800 hover:bg-leaf-200"
                aria-haspopup="menu"
                aria-expanded={menu}
                aria-label="Account menu"
              >
                {user.name.charAt(0).toUpperCase()}
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-60 rounded-2xl border border-line bg-white p-1.5 shadow-[var(--shadow-lift)]">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <MenuLink href="/account" icon={<User className="h-4 w-4" />}>My account</MenuLink>
                  <MenuLink href="/orders" icon={<Package className="h-4 w-4" />}>My orders</MenuLink>
                  <button
                    role="menuitem"
                    onClick={() => {
                      logout();
                      router.push('/');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-berry hover:bg-berry-soft"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : status === 'guest' ? (
            <Link href="/login" className="flex h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-paper">
              Sign in
            </Link>
          ) : (
            <div className="skeleton h-11 w-20" aria-hidden />
          )}

          <Link
            href="/cart"
            className="relative flex h-11 items-center gap-2 rounded-full bg-leaf-900 px-4 text-white transition-colors hover:bg-leaf-700"
            aria-label={`Cart, ${totalQuantity} items`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
            <span className="hidden text-sm font-medium sm:block">
              {totalQuantity > 0 ? formatPrice(subtotal) : 'Cart'}
            </span>
            {totalQuantity > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-turmeric px-1 text-[11px] font-semibold text-ink">
                {totalQuantity > 99 ? '99+' : totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="container-page pb-3 lg:hidden">{searchForm('search-mobile')}</div>

      {open && (
        <div className="border-t border-line bg-white lg:hidden">
          <nav className="container-page grid gap-0.5 py-3" aria-label="Mobile">
            {NAV.map((n) => (
              <MobileLink key={n.href} href={n.href}>{n.label}</MobileLink>
            ))}
            <p className="px-3 pb-1 pt-3 text-xs text-muted">Categories</p>
            {categories.map((c) => (
              <MobileLink key={c.id} href={`/categories/${c.slug}`}>{c.name}</MobileLink>
            ))}
            <MobileLink href="/orders">Track your order</MobileLink>
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-paper">
      {icon}
      {children}
    </Link>
  );
}

function MobileLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded-xl px-3 py-3 text-[15px] font-medium hover:bg-paper">
      {children}
    </Link>
  );
}
