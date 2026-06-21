'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function HistoryFilters({
  initialQuery,
  initialMissing,
}: {
  initialQuery: string;
  initialMissing: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState(initialQuery);
  const [missing, setMissing] = React.useState(initialMissing);

  const isActive = query.trim().length > 0 || missing;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    const trimmed = query.trim();
    if (trimmed) params.set('q', trimmed);
    if (missing) params.set('missing', '1');
    const qs = params.toString();
    router.push('/history' + (qs ? '?' + qs : ''));
  }

  function handleReset() {
    setQuery('');
    setMissing(false);
    router.push('/history');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <div className="relative flex-1 sm:min-w-[16rem]">
        <Icons.search
          width={16}
          height={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Titel, Firma, Material oder E-Mail …"
          aria-label="Anfragen durchsuchen"
          className="pl-9"
        />
      </div>

      <button
        type="button"
        onClick={() => setMissing((v) => !v)}
        aria-pressed={missing}
        className={cn(
          'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-all duration-150 btn-focus',
          missing
            ? 'border-brand-500/40 bg-brand-500/12 text-brand-300 shadow-glow-sm'
            : 'border-slate-700 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60 hover:text-white',
        )}
      >
        <Icons.filter width={16} height={16} />
        Nur mit fehlenden Angaben
        {missing && <Icons.check width={15} height={15} className="text-brand-300" />}
      </button>

      <div className="flex shrink-0 items-center gap-2">
        <Button type="submit" variant="primary">
          <Icons.search width={16} height={16} />
          Suchen
        </Button>
        {isActive && (
          <Button type="button" variant="ghost" onClick={handleReset}>
            Zurücksetzen
          </Button>
        )}
      </div>
    </form>
  );
}
