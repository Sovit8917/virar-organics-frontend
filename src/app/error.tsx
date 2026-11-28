'use client';

import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-berry-soft text-berry">
        <CloudOff className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-semibold">We couldn’t load this page</h1>
      <p className="mt-2 text-sm text-muted">The store server didn’t respond. Check your connection and try again.</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </div>
  );
}
