import type { Metadata, Viewport } from 'next';
import { Outfit } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Providers } from '@/components/Providers';
import { SITE_URL } from '@/lib/format';
import { listCategories } from '@/lib/services/catalog';
import './globals.css';

const font = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Virar Organics – Organic food, honest stock', template: '%s | Virar Organics' },
  description:
    'Shop organic groceries online from Virar Organics. Live stock counts, pay with Razorpay or cash on delivery, and bulk pricing for businesses.',
  openGraph: { type: 'website', siteName: 'Virar Organics', locale: 'en_IN' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#0b3a1d', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The category bar in the header is optional chrome: if the API is down the site still renders.
  const categories = await listCategories().catch(() => []);
  const navCategories = categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  return (
    <html lang="en-IN" className={font.variable}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Providers>
          <Header categories={navCategories} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
