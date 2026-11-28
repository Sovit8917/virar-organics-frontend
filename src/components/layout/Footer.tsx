import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  const head = 'mb-4 text-sm font-medium text-white';
  const col = 'space-y-2.5 text-sm text-white/65';
  const link = 'hover:text-turmeric';
  return (
    <footer className="container-page mb-4 mt-24">
      <div className="rounded-3xl bg-leaf-900 px-6 py-12 text-white sm:px-12">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              Organic food, sold with honest stock counts. If it says in stock, it’s in stock.
            </p>
          </div>
          <div>
            <h2 className={head}>Shop</h2>
            <ul className={col}>
              <li><Link className={link} href="/products">All products</Link></li>
              <li><Link className={link} href="/categories">Categories</Link></li>
              <li><Link className={link} href="/cart">Cart</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={head}>Your account</h2>
            <ul className={col}>
              <li><Link className={link} href="/account">My account</Link></li>
              <li><Link className={link} href="/account/addresses">Saved addresses</Link></li>
              <li><Link className={link} href="/orders">My orders</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={head}>For business</h2>
            <ul className={col}>
              <li><Link className={link} href="/bulk-enquiry">Bulk order enquiry</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Virar Organics. All rights reserved.</p>
          <p>Payments secured by Razorpay.</p>
        </div>
      </div>
    </footer>
  );
}
