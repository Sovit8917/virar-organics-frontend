import Image from 'next/image';
import { Apple, Carrot, Coffee, Droplet, Flame, Leaf, Nut, Wheat, type LucideIcon } from 'lucide-react';

// The catalogue may have no photos yet, so products get a tinted tile + icon derived from
// their category/name. When an admin adds an imageUrl it is used automatically.
const TINTS = [
  { bg: 'bg-[#eef4ea]', fg: 'text-[#2a7a3f]' },
  { bg: 'bg-[#f5f2e3]', fg: 'text-[#8a7a1f]' },
  { bg: 'bg-[#e9f2ef]', fg: 'text-[#2f6f60]' },
  { bg: 'bg-[#f4eee6]', fg: 'text-[#8a6a43]' },
  { bg: 'bg-[#eef0f2]', fg: 'text-[#52626e]' },
  { bg: 'bg-[#f2ece8]', fg: 'text-[#9a5f4a]' },
];

const ICONS: [RegExp, LucideIcon][] = [
  [/grain|rice|wheat|flour|atta|millet|pulse|dal|lentil|cereal/i, Wheat],
  [/fruit|apple|mango|banana|berry/i, Apple],
  [/veg|carrot|greens|produce/i, Carrot],
  [/oil|ghee|honey|syrup|juice/i, Droplet],
  [/spice|masala|chilli|pepper|turmeric/i, Flame],
  [/tea|coffee|drink|beverage/i, Coffee],
  [/nut|seed|almond|cashew|dry/i, Nut],
];

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function ProductVisual({
  name,
  categorySlug,
  imageUrl,
  sizes = '(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw',
  priority = false,
  className = '',
}: {
  name: string;
  categorySlug?: string;
  imageUrl: string | null;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-leaf-50 ${className}`}>
        <Image src={imageUrl} alt={name} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const key = `${categorySlug ?? ''} ${name}`;
  const tint = TINTS[hash(categorySlug ?? name) % TINTS.length] ?? TINTS[0]!;
  const Icon = ICONS.find(([re]) => re.test(key))?.[1] ?? Leaf;
  return (
    <div role="img" aria-label={name} className={`relative grid place-items-center overflow-hidden ${tint.bg} ${className}`}>
      <span className="grid aspect-square w-[46%] place-items-center rounded-full bg-white/80">
        <Icon className={`h-1/2 w-1/2 ${tint.fg}`} strokeWidth={1.5} aria-hidden />
      </span>
    </div>
  );
}
