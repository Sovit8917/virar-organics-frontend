import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Leaf } from 'lucide-react';
import { ProductVisual } from '@/components/product/ProductVisual';
import { EmptyState, ErrorNotice, PageBanner } from '@/components/ui/misc';
import { listCategories } from '@/lib/services/catalog';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Shop by category',
  description: 'Browse Virar Organics by category: grains, spices, oils and more.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  let categories;
  try {
    categories = await listCategories();
  } catch {
    return <div className="container-page py-10"><ErrorNotice message="We couldn’t load categories right now." /></div>;
  }
  return (
    <>
      <PageBanner
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Categories' }]}
        title="Shop by category"
        text="Find what you need by aisle."
      />
      <div className="container-page py-8">
        {categories.length === 0 ? (
          <EmptyState icon={<Leaf className="h-6 w-6" />} title="No categories yet" text="Check back soon." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                className="group block overflow-hidden rounded-xl border border-line bg-white transition-[border-color,box-shadow] hover:border-leaf-200 hover:shadow-[var(--shadow-lift)]"
              >
                <ProductVisual name={c.name} categorySlug={c.slug} imageUrl={c.imageUrl} className="aspect-[4/3] w-full" />
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold">{c.name}</h2>
                    <p className="mt-0.5 line-clamp-2 text-sm text-muted">{c.description ?? `${c.productCount} products`}</p>
                  </div>
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-leaf-50 text-leaf-700 transition-colors group-hover:bg-leaf-700 group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
