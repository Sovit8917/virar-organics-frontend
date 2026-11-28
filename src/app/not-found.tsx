import { Leaf } from 'lucide-react';
import { EmptyState } from '@/components/ui/misc';

export default function NotFound() {
  return (
    <div className="container-page">
      <EmptyState icon={<Leaf className="h-6 w-6" />} title="We couldn’t find that page" text="The link may be old, or the product may no longer be sold." actionHref="/products" actionLabel="Browse products" />
    </div>
  );
}
