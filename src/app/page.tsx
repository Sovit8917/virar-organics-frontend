import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Banknote, Building2, CreditCard, Leaf, PackageCheck, Plus, Search, ShieldCheck } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductVisual } from '@/components/product/ProductVisual';
import { LinkButton } from '@/components/ui/Button';
import { formatPrice, SITE_URL } from '@/lib/format';
import { listCategories, listProducts } from '@/lib/services/catalog';
import type { Category, Product } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { alternates: { canonical: '/' } };

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}

function SectionTitle({ title, text, href, linkLabel }: { title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-col items-center text-center">
      <h2 className="text-3xl font-medium sm:text-4xl">{title}</h2>
      {text && <p className="mt-2 max-w-md text-muted">{text}</p>}
      {href && linkLabel && (
        <Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-leaf-700 hover:underline">
          {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [categories, featuredRes, latestRes] = await Promise.all([
    safe<Category[]>(listCategories(), []),
    safe(listProducts({ isFeatured: true, limit: 8, inStock: true }), null),
    safe(listProducts({ limit: 8, inStock: true }), null),
  ]);
  const featured: Product[] = featuredRes?.items.length ? featuredRes.items : (latestRes?.items ?? []);
  const board = (latestRes?.items ?? []).slice(0, 3);

  const siteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Virar Organics',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/products?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />

      {/* Hero. Drop a photo at public/hero.jpg and it appears behind the headline automatically. */}
      <section className="container-page pt-4 sm:pt-5">
        <div className="relative flex min-h-[32rem] flex-col justify-end overflow-hidden rounded-3xl bg-leaf-900 p-7 text-white sm:p-12 lg:min-h-[38rem]">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/hero.png)' }} aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-leaf-900 via-leaf-900/70 to-leaf-900/10" aria-hidden />
          <Leaf className="pointer-events-none absolute -right-16 -top-12 h-[34rem] w-[34rem] text-white/[0.07]" strokeWidth={0.75} aria-hidden />

          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-turmeric" aria-hidden /> Live stock counts
            </span>
            <h1 className="mt-5 text-5xl font-medium leading-[1.05] sm:text-6xl">
              Organic food, with stock you can trust.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
              If it says in stock, it’s held for you the moment you check out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/products" size="lg" variant="accent">Shop now</LinkButton>
              <LinkButton href="/bulk-enquiry" size="lg" className="border border-white/40 text-white hover:bg-white/10">
                Bulk orders
              </LinkButton>
            </div>
          </div>

          {board.length > 0 && (
            <ul className="absolute bottom-10 right-10 hidden gap-3 xl:flex" aria-label="In stock now">
              {board.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="block w-48 rounded-2xl bg-white p-3 text-ink shadow-2xl shadow-black/20 transition-transform hover:-translate-y-1">
                    <ProductVisual name={p.name} categorySlug={p.category.slug} imageUrl={p.imageUrl} sizes="192px" className="aspect-[4/3] w-full rounded-xl" />
                    <p className="mt-3 truncate text-sm font-medium">{p.name}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-semibold">{formatPrice(p.price)}</span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf-900 text-white">
                        <Plus className="h-4 w-4" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ul className="mt-4 grid divide-y divide-line rounded-2xl bg-white ring-1 ring-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { icon: PackageCheck, title: 'Live stock', text: 'Held for you at checkout' },
            { icon: Banknote, title: 'Pay your way', text: 'Razorpay or cash on delivery' },
            { icon: ShieldCheck, title: 'Verified payments', text: 'Confirmed on our server' },
          ].map((f) => (
            <li key={f.title} className="flex items-center gap-3 px-6 py-5">
              <f.icon className="h-6 w-6 shrink-0 text-leaf-700" strokeWidth={1.5} aria-hidden />
              <div>
                <p className="text-sm font-medium">{f.title}</p>
                <p className="text-sm text-muted">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {categories.length > 0 && (
        <section className="container-page pt-20">
          <SectionTitle title="Shop by category" href="/categories" linkLabel="See all categories" />
          <ul className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.slug}`} className="group block rounded-2xl bg-white p-3 text-center ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)]">
                  <ProductVisual name={c.name} categorySlug={c.slug} imageUrl={c.imageUrl} className="aspect-square w-full rounded-xl" />
                  <p className="mt-3 text-sm font-medium">{c.name}</p>
                  <p className="pb-1 text-xs text-muted">{c.productCount} products</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {featured.length > 0 && (
        <section className="container-page pt-20">
          <SectionTitle
            title={featuredRes?.items.length ? 'Our picks' : 'Fresh on the shelf'}
            text="Everything here is in stock right now."
            href="/products"
            linkLabel="View all products"
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {featured.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="container-page grid gap-4 pt-20 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl bg-white p-7 ring-1 ring-line sm:p-10">
          <h2 className="text-2xl font-medium sm:text-3xl">From basket to doorstep</h2>
          <ol className="mt-8 grid gap-7 sm:grid-cols-3">
            {[
              { icon: Search, title: 'Pick what’s in stock', text: 'Out-of-stock items are clearly marked, never hidden in the cart.' },
              { icon: CreditCard, title: 'Pay your way', text: 'Razorpay online, or cash on delivery. Confirmed even if you close the tab.' },
              { icon: PackageCheck, title: 'Track your order', text: 'Pending, Paid, Shipped, Delivered. Cancel any time before it ships.' },
            ].map((s, i) => (
              <li key={s.title}>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-leaf-50 text-leaf-800">
                  <s.icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-medium tracking-normal">{i + 1}. {s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-leaf-900 p-7 text-white sm:p-10">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-turmeric text-ink">
            <Building2 className="h-6 w-6" strokeWidth={1.5} aria-hidden />
          </span>
          <div className="mt-10">
            <h2 className="text-2xl font-medium sm:text-3xl">Buying in volume?</h2>
            <p className="mt-2 leading-relaxed text-white/70">Cafés, shops and caterers: tell us the product and quantity and we’ll call you back with a quote.</p>
            <LinkButton href="/bulk-enquiry" size="lg" variant="accent" className="mt-6">Get a bulk quote</LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
