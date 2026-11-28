import { SearchX } from 'lucide-react';
import { buildHref, toQuery, type ParsedFilters } from '@/lib/catalog-query';
import { listProducts } from '@/lib/services/catalog';
import { EmptyState, ErrorNotice, Pagination } from '@/components/ui/misc';
import { ProductCard } from './ProductCard';
import { SortSelect } from './SortSelect';

export async function ProductResults({ filters, basePath }: { filters: ParsedFilters; basePath: string }) {
  let result;
  try {
    result = await listProducts(toQuery(filters));
  } catch {
    return <ErrorNotice message="We couldn’t load products right now. Please refresh in a moment." />;
  }
  const { items, meta } = result;
  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white ring-1 ring-line">
        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="No products match"
          text="Try removing a filter or searching for something broader."
          actionHref="/products"
          actionLabel="See all products"
        />
      </div>
    );
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          Showing <span className="font-semibold text-ink">{meta.total}</span> {meta.total === 1 ? 'product' : 'products'}
        </p>
        <SortSelect filters={filters} basePath={basePath} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
      <Pagination meta={meta} hrefFor={(page) => buildHref(basePath, filters, { page })} />
    </>
  );
}
