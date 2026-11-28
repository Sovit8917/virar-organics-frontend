'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ProductVisual } from './ProductVisual';

export function ProductGallery({ name, categorySlug, images }: { name: string; categorySlug: string; images: string[] }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? null;
  return (
    <div>
      <ProductVisual
        name={name}
        categorySlug={categorySlug}
        imageUrl={current}
        priority
        sizes="(min-width:1024px) 50vw, 100vw"
        className="aspect-square w-full rounded-2xl ring-1 ring-line"
      />
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto" aria-label="Product images">
          {images.map((src, i) => (
            <li key={src}>
              <button
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={`relative block h-16 w-16 overflow-hidden rounded-lg border-2 ${i === active ? 'border-leaf-700' : 'border-line'}`}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
