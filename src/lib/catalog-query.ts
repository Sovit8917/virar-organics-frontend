import type { ProductQuery } from './services/catalog';

export type SearchParams = Record<string, string | string[] | undefined>;

export const SORTS = {
  newest: { label: 'Newest', sortBy: 'createdAt', sortOrder: 'desc' },
  'price-asc': { label: 'Price: low to high', sortBy: 'price', sortOrder: 'asc' },
  'price-desc': { label: 'Price: high to low', sortBy: 'price', sortOrder: 'desc' },
  'name-asc': { label: 'Name: A to Z', sortBy: 'name', sortOrder: 'asc' },
} as const;
export type SortKey = keyof typeof SORTS;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => {
  if (v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export interface ParsedFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  sort: SortKey;
  page: number;
}

export function parseFilters(sp: SearchParams): ParsedFilters {
  const sort = one(sp.sort);
  const page = Number(one(sp.page));
  return {
    search: one(sp.search)?.slice(0, 100),
    category: one(sp.category),
    minPrice: num(one(sp.minPrice)),
    maxPrice: num(one(sp.maxPrice)),
    inStock: one(sp.inStock) === 'true',
    sort: sort && sort in SORTS ? (sort as SortKey) : 'newest',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function toQuery(f: ParsedFilters, limit = 12): ProductQuery {
  const s = SORTS[f.sort];
  return {
    page: f.page,
    limit,
    search: f.search,
    category: f.category,
    minPrice: f.minPrice,
    maxPrice: f.maxPrice,
    inStock: f.inStock ? true : undefined,
    sortBy: s.sortBy,
    sortOrder: s.sortOrder,
  };
}

export function buildHref(base: string, f: ParsedFilters, overrides: Partial<ParsedFilters> = {}) {
  const m = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (m.search) p.set('search', m.search);
  if (m.category && !base.startsWith('/categories/')) p.set('category', m.category);
  if (m.minPrice !== undefined) p.set('minPrice', String(m.minPrice));
  if (m.maxPrice !== undefined) p.set('maxPrice', String(m.maxPrice));
  if (m.inStock) p.set('inStock', 'true');
  if (m.sort !== 'newest') p.set('sort', m.sort);
  if (m.page > 1) p.set('page', String(m.page));
  const qs = p.toString();
  return qs ? `${base}?${qs}` : base;
}
