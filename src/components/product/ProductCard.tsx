import Link from 'next/link';
import { discountPercent, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { AddToCart } from './AddToCart';
import { ProductVisual } from './ProductVisual';
import { StockBadge } from './StockBadge';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const off = discountPercent(product.price, product.compareAtPrice);
  return (
    <article className="group flex flex-col rounded-2xl bg-white p-3 ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)]">
      <Link href={`/products/${product.slug}`} className="relative block overflow-hidden rounded-xl" aria-label={product.name}>
        <ProductVisual
          name={product.name}
          categorySlug={product.category.slug}
          imageUrl={product.imageUrl}
          priority={priority}
          className="aspect-[4/3] w-full"
        />
        {off > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-turmeric px-2.5 py-1 text-xs font-semibold text-ink">
            {off}% off
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3.5">
        <Link href={`/categories/${product.category.slug}`} className="text-xs text-muted hover:text-leaf-700">
          {product.category.name}
        </Link>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6rem] text-[15px] font-medium leading-snug tracking-normal">
          <Link href={`/products/${product.slug}`} className="hover:text-leaf-700">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1">
          <StockBadge product={product} />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <p className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
            <p>
              <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
              <span className="ml-1 text-xs text-muted">/ {product.unit}</span>
            </p>
          </div>
          <AddToCart product={product} compact />
        </div>
      </div>
    </article>
  );
}
