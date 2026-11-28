import type { Metadata } from 'next';
import { BulkEnquiryForm } from '@/components/BulkEnquiryForm';
import { PageHeading } from '@/components/ui/misc';
import { listProducts } from '@/lib/services/catalog';
import type { SearchParams } from '@/lib/catalog-query';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Bulk order enquiry',
  description: 'Buying organic food in volume? Send a bulk enquiry and the Virar Organics team will get back to you with a quote.',
  alternates: { canonical: '/bulk-enquiry' },
};

export default async function BulkEnquiryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const wanted = Array.isArray(sp.product) ? sp.product[0] : sp.product;
  let products: { id: string; name: string; slug: string }[] = [];
  try {
    products = (await listProducts({ limit: 100, sortBy: 'name', sortOrder: 'asc' })).items.map((p) => ({ id: p.id, name: p.name, slug: p.slug }));
  } catch {
    /* form still works with a free-text product name */
  }
  const preselected = products.find((p) => p.slug === wanted)?.id;
  return (
    <div className="container-page max-w-3xl py-10">
      <PageHeading title="Bulk order enquiry" text="Tell us what you need and how much. A member of our sales team will contact you with pricing and delivery options." />
      <BulkEnquiryForm products={products} preselectedId={preselected} />
    </div>
  );
}
