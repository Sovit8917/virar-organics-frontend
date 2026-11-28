import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ShieldCheck, Truck, Boxes } from 'lucide-react';
import { AddToCart } from '@/components/product/AddToCart';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGallery } from '@/components/product/ProductGallery';
import { StockBadge } from '@/components/product/StockBadge';
import { LinkButton } from '@/components/ui/Button';
import { ApiError } from '@/lib/api';
import { discountPercent, formatPrice, SITE_URL } from '@/lib/format';
import { getProduct, listProducts } from '@/lib/services/catalog';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function load(slug: string): Promise<Product | null> {
  try {
    return await getProduct(slug);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await load(slug).catch(() => null);
  if (!p) return { title: 'Product not found' };
  const description = p.shortDescription ?? p.description?.slice(0, 160) ?? `Buy ${p.name} from Virar Organics.`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description, type: 'website', images: p.imageUrl ? [p.imageUrl] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await load(slug);
  if (!product) notFound();

  const related = await listProducts({ category: product.category.slug, limit: 5 })
    .then((r) => r.items.filter((x) => x.id !== product.id).slice(0, 4))
    .catch(() => []);

  const off = discountPercent(product.price, product.compareAtPrice);
  const images = [...new Set([product.imageUrl, ...product.images].filter((u): u is string => !!u))];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description ?? product.shortDescription ?? undefined,
    image: images.length ? images : undefined,
    category: product.category.name,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/products" className="hover:text-leaf-700">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-leaf-700">{product.category.name}</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery name={product.name} categorySlug={product.category.slug} images={images} />
        </div>

        <div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
            <Link href={`/categories/${product.category.slug}`} className="text-sm font-medium text-leaf-700 hover:underline">
              {product.category.name}
            </Link>
            <h1 className="mt-1 text-3xl font-medium sm:text-4xl">{product.name}</h1>
            {product.shortDescription && <p className="mt-3 text-base leading-relaxed text-muted">{product.shortDescription}</p>}

            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line pt-6">
              <span className="text-4xl font-semibold">{formatPrice(product.price)}</span>
              <span className="text-muted">per {product.unit}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-lg text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
                  <span className="rounded-full bg-turmeric px-2.5 py-1 text-xs font-semibold text-ink">{off}% off</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">Inclusive of all taxes · delivery included</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <StockBadge product={product} detailed />
              <span className="text-xs text-muted">SKU {product.sku}</span>
            </div>

            <div className="mt-6 max-w-md">
              <AddToCart product={product} withQuantity />
            </div>
          </div>

          <ul className="mt-4 divide-y divide-line rounded-2xl bg-white text-sm ring-1 ring-line">
            <li className="flex gap-3 p-4"><Boxes className="h-5 w-5 shrink-0 text-leaf-600" aria-hidden /><span>Stock is reserved the moment you place your order, so what you buy is what we have.</span></li>
            <li className="flex gap-3 p-4"><Truck className="h-5 w-5 shrink-0 text-leaf-600" aria-hidden /><span>Pay online with Razorpay or choose cash on delivery.</span></li>
            <li className="flex gap-3 p-4"><ShieldCheck className="h-5 w-5 shrink-0 text-leaf-600" aria-hidden /><span>Online payments are signature-verified on our server.</span></li>
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-leaf-50 p-4 text-sm">
            <span className="font-medium">Buying for a shop, café or event?</span>
            <LinkButton href={`/bulk-enquiry?product=${product.slug}`} variant="outline" size="sm" className="bg-white">
              Ask for bulk pricing
            </LinkButton>
          </div>
        </div>
      </div>

      {product.description && (
        <section className="mt-10 rounded-2xl bg-white p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold">About this product</h2>
          <p className="max-w-3xl whitespace-pre-line leading-relaxed text-ink/90">{product.description}</p>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-semibold">More from {product.category.name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
