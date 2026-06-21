import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getUsage } from '@/lib/usage';
import { toRequestDTO } from '@/lib/serialize';
import { prisma } from '@/lib/db';
import { PageContainer, PageHeader } from '@/components/app/PageHeader';
import { ConfidenceMeter } from '@/components/app/ConfidenceMeter';
import { StatusBadge } from '@/components/app/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { formatDate, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type StatCard = {
  key: string;
  label: string;
  value: string;
  hint?: string;
  icon: keyof typeof Icons;
  iconWrap: string;
  iconColor: string;
  valueColor?: string;
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, monthCount, missingCount, recentRows, usage] = await Promise.all([
    prisma.parsedRequest.count({ where: { userId: user.id } }),
    prisma.parsedRequest.count({
      where: { userId: user.id, createdAt: { gte: startOfMonth } },
    }),
    prisma.parsedRequest.count({
      where: { userId: user.id, NOT: { missingFields: '[]' } },
    }),
    prisma.parsedRequest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    getUsage(user.id),
  ]);

  const recent = recentRows.map(toRequestDTO);

  const tarifHint = usage.unlimited
    ? 'Unbegrenzt'
    : `${Math.max(0, usage.remaining)} verbleibend`;

  const stats: StatCard[] = [
    {
      key: 'total',
      label: 'Analysen gesamt',
      value: String(total),
      icon: 'list',
      iconWrap: 'bg-brand-500/12 border-brand-500/20',
      iconColor: 'text-brand-300',
    },
    {
      key: 'month',
      label: 'Diesen Monat',
      value: String(monthCount),
      icon: 'calendar',
      iconWrap: 'bg-accent-500/12 border-accent-500/20',
      iconColor: 'text-accent-400',
    },
    {
      key: 'missing',
      label: 'Mit fehlenden Angaben',
      value: String(missingCount),
      icon: 'alert',
      iconWrap: 'bg-amber-500/12 border-amber-500/20',
      iconColor: 'text-amber-300',
      valueColor: missingCount > 0 ? 'text-amber-300' : 'text-white',
    },
    {
      key: 'plan',
      label: 'Tarif',
      value: usage.planName,
      hint: tarifHint,
      icon: 'card',
      iconWrap: 'bg-emerald-500/12 border-emerald-500/20',
      iconColor: 'text-emerald-300',
    },
  ];

  const tips: { icon: keyof typeof Icons; title: string; text: string }[] = [
    {
      icon: 'upload',
      title: 'Anfrage einfügen',
      text: 'Kopieren Sie eine E-Mail oder einen Text – OfferParse erkennt alle Felder automatisch.',
    },
    {
      icon: 'alert',
      title: 'Lücken prüfen',
      text: 'Fehlende Angaben werden markiert, damit Sie schnell nachfassen können.',
    },
    {
      icon: 'download',
      title: 'Sauber exportieren',
      text: 'Übernehmen Sie strukturierte Daten direkt als CSV oder JSON in Ihr Angebot.',
    },
  ];

  return (
    <PageContainer>
      <PageHeader title="Dashboard" description="Ihr Überblick über alle Analysen.">
        <Link href="/parse" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Icons.plus width={16} height={16} />
          Neue Analyse
        </Link>
      </PageHeader>

      {/* Stat-Karten */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.key}
            className="card-surface group relative overflow-hidden p-5 transition-colors hover:border-slate-700"
          >
            <div
              className={cn(
                'mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border',
                s.iconWrap,
              )}
            >
              {(() => {
                const Icon = Icons[s.icon];
                return <Icon width={18} height={18} className={s.iconColor} />;
              })()}
            </div>
            <div
              className={cn(
                'text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl',
                s.valueColor ?? 'text-white',
              )}
            >
              {s.value}
            </div>
            <div className="mt-1 text-sm text-slate-400">{s.label}</div>
            {s.hint && <div className="mt-0.5 text-xs font-medium text-slate-500">{s.hint}</div>}
          </div>
        ))}
      </div>

      {/* Hauptbereich */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Letzte Anfragen */}
        <div className="card-surface flex flex-col lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 p-5">
            <div className="flex items-center gap-2.5">
              <Icons.history width={18} height={18} className="text-brand-300" />
              <h2 className="text-base font-semibold tracking-tight text-white">Letzte Anfragen</h2>
            </div>
            {recent.length > 0 && (
              <Link
                href="/history"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-300 transition-colors hover:text-brand-200"
              >
                Alle ansehen
                <Icons.arrowRight width={14} height={14} />
              </Link>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/10 shadow-glow-sm">
                <Icons.sparkles width={22} height={22} className="text-brand-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Noch keine Analysen vorhanden</p>
                <p className="mx-auto mt-1 max-w-xs text-sm text-slate-400">
                  Fügen Sie Ihre erste Anfrage ein und lassen Sie alle Angebotsdaten automatisch
                  erkennen.
                </p>
              </div>
              <Link
                href="/parse"
                className={cn('mt-1', buttonVariants({ variant: 'primary', size: 'md' }))}
              >
                <Icons.sparkles width={16} height={16} />
                Erste Analyse starten
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/70">
              {recent.map((r) => {
                const title =
                  r.title || r.fields.companyName || 'Anfrage';
                const subParts = [r.fields.companyName, r.fields.material].filter(
                  (v): v is string => Boolean(v) && v !== title,
                );
                const missingN = r.missingFields.length;
                return (
                  <li key={r.id}>
                    <Link
                      href={`/history/${r.id}`}
                      className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-slate-100 group-hover:text-white">
                            {title}
                          </span>
                          {missingN > 0 && (
                            <Badge tone="danger" className="shrink-0">
                              {missingN} fehlen
                            </Badge>
                          )}
                        </div>
                        {subParts.length > 0 && (
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {subParts.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 sm:shrink-0">
                        <ConfidenceMeter
                          score={r.confidenceScore}
                          size="sm"
                          className="w-[120px] max-w-[120px]"
                        />
                        <StatusBadge status={r.status} />
                        <span className="hidden whitespace-nowrap text-xs text-slate-500 md:inline">
                          {formatDate(r.createdAt)}
                        </span>
                        <Icons.chevronRight
                          width={16}
                          height={16}
                          className="hidden shrink-0 text-slate-600 transition-colors group-hover:text-slate-400 sm:block"
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Schnellstart */}
        <div className="card-surface flex flex-col p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <Icons.zap width={18} height={18} className="text-brand-300" />
            <h2 className="text-base font-semibold tracking-tight text-white">Schnellstart</h2>
          </div>
          <ul className="flex flex-col gap-4">
            {tips.map((t) => {
              const Icon = Icons[t.icon];
              return (
                <li key={t.title} className="flex gap-3">
                  <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-ink-900/60">
                    <Icon width={15} height={15} className="text-slate-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100">{t.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{t.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link
            href="/parse"
            className={cn(
              'mt-5 w-full',
              buttonVariants({ variant: 'subtle', size: 'md' }),
            )}
          >
            <Icons.plus width={16} height={16} />
            Analyse starten
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
