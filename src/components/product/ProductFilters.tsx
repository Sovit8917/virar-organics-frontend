'use client';

import { Check, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { buildHref, type ParsedFilters } from '@/lib/catalog-query';
import type { Category } from '@/lib/types';

export function ProductFilters({
  filters,
  categories,
  basePath,
  lockedCategory = false,
}: {
  filters: ParsedFilters;
  categories: Category[];
  basePath: string;
  lockedCategory?: boolean;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [min, setMin] = useState(filters.minPrice?.toString() ?? '');
  const [max, setMax] = useState(filters.maxPrice?.toString() ?? '');

  const go = (o: Partial<ParsedFilters>) => router.push(buildHref(basePath, filters, { page: 1, ...o }));
  const href = (o: Partial<ParsedFilters>) => buildHref(basePath, filters, { page: 1, ...o });

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const lo = min === '' ? undefined : Number(min);
    const hi = max === '' ? undefined : Number(max);
    go({
      minPrice: lo !== undefined && lo >= 0 ? lo : undefined,
      maxPrice: hi !== undefined && hi >= 0 && (lo === undefined || hi >= lo) ? hi : undefined,
    });
  };

  const activeCategory = categories.find((c) => c.slug === filters.category);
  const hasPrice = filters.minPrice !== undefined || filters.maxPrice !== undefined;
  const applied = [
    filters.search && { key: 'search', label: `“${filters.search}”`, remove: { search: undefined } },
    !lockedCategory && activeCategory && { key: 'cat', label: activeCategory.name, remove: { category: undefined } },
    hasPrice && {
      key: 'price',
      label: `₹${filters.minPrice ?? 0} – ${filters.maxPrice !== undefined ? `₹${filters.maxPrice}` : 'any'}`,
      remove: { minPrice: undefined, maxPrice: undefined },
    },
    filters.inStock && { key: 'stock', label: 'In stock only', remove: { inStock: false } },
  ].filter(Boolean) as { key: string; label: string; remove: Partial<ParsedFilters> }[];

  const input =
    'h-10 w-full rounded-full border border-line bg-white px-3 text-sm focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-200';
  const heading = 'mb-3 text-sm font-semibold';

  return (
    <aside aria-label="Filters" className="lg:sticky lg:top-28 lg:self-start">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="mb-4 flex h-11 w-full items-center justify-between rounded-full border border-line bg-white px-5 text-sm font-medium lg:hidden"
      >
        <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters</span>
        {applied.length > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] text-white">{applied.length}</span>
        )}
      </button>

      <div className={`${mobileOpen ? 'block' : 'hidden'} space-y-6 rounded-2xl bg-white p-5 ring-1 ring-line lg:block`}>
        {applied.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Applied</h2>
              <Link href={lockedCategory ? basePath : '/products'} className="text-xs font-medium text-leaf-700 hover:underline">
                Clear all
              </Link>
            </div>
            <ul className="flex flex-wrap gap-2">
              {applied.map((a) => (
                <li key={a.key}>
                  <Link
                    href={href(a.remove)}
                    className="inline-flex items-center gap-1 rounded-full bg-leaf-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-leaf-800 hover:bg-leaf-100"
                    aria-label={`Remove filter ${a.label}`}
                  >
                    {a.label}
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!lockedCategory && categories.length > 0 && (
          <div className={applied.length > 0 ? 'border-t border-line pt-6' : ''}>
            <h2 className={heading}>Category</h2>
            <ul className="-mx-2 space-y-0.5">
              <li>
                <Link
                  href={href({ category: undefined })}
                  aria-current={!filters.category ? 'true' : undefined}
                  className={`flex items-center justify-between rounded-lg px-2 py-2 text-sm ${!filters.category ? 'bg-leaf-50 font-semibold text-leaf-800' : 'hover:bg-leaf-50'}`}
                >
                  All categories
                  {!filters.category && <Check className="h-4 w-4" aria-hidden />}
                </Link>
              </li>
              {categories.map((c) => {
                const on = filters.category === c.slug;
                return (
                  <li key={c.id}>
                    <Link
                      href={href({ category: c.slug })}
                      aria-current={on ? 'true' : undefined}
                      className={`flex items-center justify-between rounded-lg px-2 py-2 text-sm ${on ? 'bg-leaf-50 font-semibold text-leaf-800' : 'hover:bg-leaf-50'}`}
                    >
                      <span>{c.name}</span>
                      <span className="text-xs text-muted">{c.productCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <form onSubmit={applyPrice} className="border-t border-line pt-6">
          <h2 className={heading}>Price (₹)</h2>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="f-min" className="sr-only">Minimum price</label>
              <input id="f-min" type="number" min={0} inputMode="numeric" placeholder="Min" className={input} value={min} onChange={(e) => setMin(e.target.value)} />
            </div>
            <div>
              <label htmlFor="f-max" className="sr-only">Maximum price</label>
              <input id="f-max" type="number" min={0} inputMode="numeric" placeholder="Max" className={input} value={max} onChange={(e) => setMax(e.target.value)} />
            </div>
          </div>
          <Button type="submit" size="sm" variant="outline" className="mt-3 w-full">Apply price</Button>
        </form>

        <div className="border-t border-line pt-6">
          <h2 className={heading}>Availability</h2>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded accent-leaf-700"
              checked={filters.inStock}
              onChange={(e) => go({ inStock: e.target.checked })}
            />
            In stock only
          </label>
        </div>
      </div>
    </aside>
  );
}
