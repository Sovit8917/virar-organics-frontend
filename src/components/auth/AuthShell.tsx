import { Banknote, PackageCheck, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/layout/Logo';

const POINTS = [
  { icon: PackageCheck, text: 'Live stock counts, held for you at checkout' },
  { icon: Banknote, text: 'Pay online or cash on delivery' },
  { icon: ShieldCheck, text: 'Your cart follows you when you sign in' },
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white ring-1 ring-line lg:grid-cols-[1fr_1.1fr]">
        <div className="hidden flex-col justify-between bg-leaf-900 p-10 text-white lg:flex">
          <Logo light />
          <div>
            <p className="text-4xl font-medium leading-tight">Organic food, with honest stock.</p>
            <ul className="mt-8 space-y-4 text-sm text-white/90">
              {POINTS.map((p) => (
                <li key={p.text} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-turmeric text-ink">
                    <p.icon className="h-5 w-5" aria-hidden />
                  </span>
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs font-medium text-white/70">Payments secured by Razorpay.</p>
        </div>
        <div className="p-7 sm:p-10">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 text-3xl font-semibold lg:mt-0">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </div>
  );
}
