import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductResults } from '@/components/product/ProductResults';
import { PageBanner, ProductGridSkeleton } from '@/components/ui/misc';
import { parseFilters, type SearchParams } from '@/lib/catalog-query';
import { listCategories } from '@/lib/services/catalog';
import type { Category } from '@/lib/types';

export const dynamic = 'force-dynamic'; // stock must never be stale

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const f = parseFilters(await searchParams);
  return {
    title: f.search ? `Search: ${f.search}` : 'Shop organic products',
    description: 'Browse organic groceries with live stock, clear prices and fast checkout.',
    alternates: { canonical: '/products' },
    robots: f.search || f.page > 1 || f.category ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filters = parseFilters(await searchParams);
  let categories: Category[] = [];
  try {
    categories = await listCategories();
  } catch {
    /* filters degrade gracefully */
  }
  return (
    <>
      <PageBanner
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Shop' }]}
        title={filters.search ? `Results for “${filters.search}”` : 'Shop all products'}
        text="Every stock count you see here is live from our inventory."
      />
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[16.5rem_1fr] lg:gap-8">
        <ProductFilters filters={filters} categories={categories} basePath="/products" />
        <div className="min-w-0">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductResults filters={filters} basePath="/products" />
          </Suspense>
        </div>
      </div>
    </>
  );
}
