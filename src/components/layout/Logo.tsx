import Link from 'next/link';
import { Leaf } from 'lucide-react';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Virar Organics home">
      <span className={`grid h-9 w-9 place-items-center rounded-full ${light ? 'bg-turmeric text-ink' : 'bg-leaf-900 text-turmeric'}`}>
        <Leaf className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <span className={`text-xl font-semibold leading-none tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Virar Organics
      </span>
    </Link>
  );
}
