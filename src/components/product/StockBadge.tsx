import type { Product } from '@/lib/types';

export function StockBadge({ product, detailed = false }: { product: Pick<Product, 'stock' | 'stockStatus'>; detailed?: boolean }) {
  const { stockStatus, stock } = product;
  const map = {
    IN_STOCK: { cls: 'text-leaf-700', dot: 'bg-leaf-500', text: 'In stock' },
    LOW_STOCK: { cls: 'text-[#8a5f06]', dot: 'bg-turmeric', text: `Only ${stock} left` },
    OUT_OF_STOCK: { cls: 'text-berry', dot: 'bg-berry', text: 'Out of stock' },
  } as const;
  const s = map[stockStatus];
  const text = detailed && stockStatus === 'IN_STOCK' ? `In stock, ${stock} available` : s.text;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${s.cls}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden />
      {text}
    </span>
  );
}
