import { get, getPage } from '../api';
import type { Category, Paginated, Product } from '../types';

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isFeatured?: boolean;
  sortBy?: 'createdAt' | 'price' | 'name';
  sortOrder?: 'asc' | 'desc';
}

const clean = (q: ProductQuery) =>
  Object.fromEntries(Object.entries(q).filter(([, v]) => v !== undefined && v !== ''));

export const listProducts = (q: ProductQuery = {}): Promise<Paginated<Product>> =>
  getPage<Product>('/products', clean(q));

export const getProduct = (idOrSlug: string) =>
  get<Product>(`/products/${encodeURIComponent(idOrSlug)}`);

export const listCategories = async (): Promise<Category[]> =>
  (await getPage<Category>('/categories', { limit: 100 })).items;
