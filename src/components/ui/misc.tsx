import Link from 'next/link';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Meta } from '@/lib/types';
import { LinkButton } from './Button';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  actionHref,
  actionLabel,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-xl bg-leaf-50 text-leaf-700">{icon}</div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted">{text}</p>
      {actionHref && actionLabel && (
        <LinkButton href={actionHref} className="mt-6">
          {actionLabel}
        </LinkButton>
      )}
    </div>
  );
}

export function PageHeading({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {text && <p className="mt-2 max-w-2xl text-muted">{text}</p>}
    </div>
  );
}

/** Quiet title block with breadcrumbs, used at the top of catalogue pages. */
export function PageBanner({
  title,
  text,
  crumbs,
}: {
  title: string;
  text?: string;
  crumbs?: { href?: string; label: string }[];
}) {
  return (
    <div className="container-page pt-8 sm:pt-10">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
              {c.href ? (
                <Link href={c.href} className="hover:text-ink">{c.label}</Link>
              ) : (
                <span className="text-ink">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <h1 className="text-4xl font-medium sm:text-5xl">{title}</h1>
      {text && <p className="mt-3 max-w-2xl text-lg text-muted">{text}</p>}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          <div className="skeleton aspect-[4/3] w-full !rounded-none" />
          <div className="space-y-2.5 p-4">
            <div className="skeleton h-3 w-1/3" />
            <div className="skeleton h-5 w-4/5" />
            <div className="skeleton h-5 w-1/3" />
            <div className="skeleton mt-4 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Link-based pagination so it works in Server Components and is crawlable. */
export function Pagination({
  meta,
  hrefFor,
}: {
  meta: Meta;
  hrefFor: (page: number) => string;
}) {
  if (meta.totalPages <= 1) return null;
  const { page, totalPages } = meta;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  const item = 'grid h-10 min-w-10 place-items-center rounded-full border px-3 text-sm font-medium';
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={`${item} border-line bg-white hover:border-leaf-900`} aria-label="Previous page" rel="prev">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      )}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - (pages[i - 1] ?? 0) > 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={hrefFor(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${item} ${p === page ? 'border-leaf-900 bg-leaf-900 text-white' : 'border-line bg-white hover:border-leaf-900'}`}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={`${item} border-line bg-white hover:border-leaf-900`} aria-label="Next page" rel="next">
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-berry/30 bg-berry-soft px-4 py-3 text-sm text-berry" role="alert">
      {message}
    </div>
  );
}
