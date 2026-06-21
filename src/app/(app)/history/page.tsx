import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { PageContainer, PageHeader } from '@/components/app/PageHeader';
import { HistoryFilters } from '@/components/app/HistoryFilters';
import { StatusBadge } from '@/components/app/StatusBadge';
import { ConfidenceMeter } from '@/components/app/ConfidenceMeter';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type WhereClause = {
  userId: string;
  OR?: Array<Record<string, { contains: string }>>;
  NOT?: { missingFields: string };
};

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; missing?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const onlyMissing = sp.missing === '1';

  const user = await getCurrentUser();
  if (!user) return null;

  const where: WhereClause = { userId: user.id };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { companyName: { contains: q } },
      { material: { contains: q } },
      { email: { contains: q } },
    ];
  }
  if (onlyMissing) {
    where.NOT = { missingFields: '[]' };
  }

  const requests = await prisma.parsedRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  const hasFilters = q.length > 0 || onlyMissing;

  return (
    <PageContainer>
      <PageHeader title="Verlauf" description="Alle verarbeiteten Anfragen.">
        <Link href="/parse" className={buttonVariants({ variant: 'primary' })}>
          <Icons.plus width={16} height={16} />
          Neue Analyse
        </Link>
      </PageHeader>

      <div className="mt-6">
        <HistoryFilters initialQuery={q} initialMissing={onlyMissing} />
      </div>

      <p className="mt-5 text-sm text-slate-400">
        <span className="font-semibold text-slate-200">{requests.length}</span>{' '}
        {requests.length === 1 ? 'Anfrage' : 'Anfragen'}
      </p>

      {requests.length === 0 ? (
        <EmptyState hasFilters={hasFilters} />
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {requests.map((r, i) => {
            const missingCount = parseMissingCount(r.missingFields);
            const meta = [r.companyName, r.material].filter(Boolean).join(' · ');
            return (
              <li key={r.id}>
                <Link
                  href={`/history/${r.id}`}
                  className="group card-surface flex flex-col gap-4 rounded-2xl p-4 transition-all duration-150 hover:border-brand-500/40 hover:shadow-glow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5 animate-fade-up"
                  style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-medium text-white transition-colors group-hover:text-brand-200">
                        {r.title || 'Unbenannte Anfrage'}
                      </span>
                      <StatusBadge status={r.status} />
                      {missingCount > 0 && (
                        <Badge tone="danger">
                          <Icons.alert width={12} height={12} />
                          {missingCount} {missingCount === 1 ? 'fehlt' : 'fehlen'}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-sm text-slate-400">
                      {meta || 'Keine weiteren Angaben'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 sm:gap-5">
                    <div className="w-32 sm:w-40">
                      <ConfidenceMeter score={r.confidenceScore} size="sm" />
                    </div>
                    <span className="hidden whitespace-nowrap text-xs text-slate-500 sm:inline">
                      {formatDate(r.createdAt)}
                    </span>
                    <Icons.chevronRight
                      width={16}
                      height={16}
                      className="hidden shrink-0 text-slate-600 transition-colors group-hover:text-brand-300 sm:block"
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}

function parseMissingCount(raw: string | null | undefined): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-ink-900/40 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-ink-850 text-brand-300 shadow-glow-sm">
        <Icons.search width={20} height={20} />
      </div>
      {hasFilters ? (
        <>
          <h3 className="mt-4 text-base font-semibold text-white">Keine Treffer</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            Für die aktuellen Filter wurde keine Anfrage gefunden. Passen Sie die Suche an oder
            setzen Sie die Filter zurück.
          </p>
          <Link
            href="/history"
            className={buttonVariants({ variant: 'outline', className: 'mt-5' })}
          >
            Filter zurücksetzen
          </Link>
        </>
      ) : (
        <>
          <h3 className="mt-4 text-base font-semibold text-white">Noch keine Anfragen</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            Sobald Sie Ihre erste Anfrage analysieren, erscheint sie hier im Verlauf.
          </p>
          <Link
            href="/parse"
            className={buttonVariants({ variant: 'primary', className: 'mt-5' })}
          >
            <Icons.plus width={16} height={16} />
            Erste Analyse starten
          </Link>
        </>
      )}
    </div>
  );
}
