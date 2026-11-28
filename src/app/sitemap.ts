import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/format';
import { listCategories, listProducts } from '@/lib/services/catalog';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = ['', '/products', '/categories', '/bulk-enquiry'].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
  }));
  try {
    const cats = await listCategories();
    entries.push(...cats.map((c) => ({ url: `${SITE_URL}/categories/${c.slug}`, lastModified: now })));
    for (let page = 1; page <= 20; page++) {
      const { items, meta } = await listProducts({ page, limit: 100 });
      entries.push(...items.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: new Date(p.createdAt) })));
      if (page >= meta.totalPages) break;
    }
  } catch {
    /* API unavailable: static routes only */
  }
  return entries;
}
