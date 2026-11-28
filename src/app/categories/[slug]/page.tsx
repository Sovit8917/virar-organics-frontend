import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductResults } from '@/components/product/ProductResults';
import { PageBanner, ProductGridSkeleton } from '@/components/ui/misc';
import { ApiError, get } from '@/lib/api';
import { parseFilters, type SearchParams } from '@/lib/catalog-query';
import type { Category } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function load(slug: string): Promise<Category | null> {
  try {
    return await get<Category>(`/categories/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await load(slug).catch(() => null);
  if (!c) return { title: 'Category' };
  return {
    title: `${c.name} – organic ${c.name.toLowerCase()}`,
    description: c.description ?? `Shop ${c.name} from Virar Organics.`,
    alternates: { canonical: `/categories/${c.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const category = await load(slug);
  if (!category) notFound();
  const filters = { ...parseFilters(await searchParams), category: category.slug };
  const base = `/categories/${category.slug}`;
  return (
    <>
      <PageBanner
        crumbs={[{ href: '/', label: 'Home' }, { href: '/categories', label: 'Categories' }, { label: category.name }]}
        title={category.name}
        text={category.description ?? undefined}
      />
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[16.5rem_1fr] lg:gap-8">
        <ProductFilters filters={filters} categories={[]} basePath={base} lockedCategory />
        <div className="min-w-0">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductResults filters={filters} basePath={base} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
