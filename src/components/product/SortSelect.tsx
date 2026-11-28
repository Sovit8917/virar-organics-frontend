'use client';

import { useRouter } from 'next/navigation';
import { buildHref, SORTS, type ParsedFilters } from '@/lib/catalog-query';

export function SortSelect({ filters, basePath }: { filters: ParsedFilters; basePath: string }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Sort by</span>
      <select
        value={filters.sort}
        onChange={(e) =>
          router.push(buildHref(basePath, filters, { page: 1, sort: e.target.value as ParsedFilters['sort'] }))
        }
        className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-200"
      >
        {Object.entries(SORTS).map(([k, v]) => (
          <option key={k} value={k}>{v.label}</option>
        ))}
      </select>
    </label>
  );
}
