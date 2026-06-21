import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { isActiveStatus } from '@/lib/plans';
import { formatDate, initials } from '@/lib/utils';
import { PageContainer, PageHeader } from '@/components/app/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/ui/icons';
import { AdminActivateForm } from '@/components/app/AdminActivateForm';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      subscription: { include: { plan: true } },
      _count: { select: { parsedRequests: true } },
      parsedRequests: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { createdAt: true, title: true },
      },
    },
  });

  const totalUsers = users.length;
  const totalAnalyses = await prisma.parsedRequest.count();
  const activeSubs = users.filter(
    (u) => u.subscription && isActiveStatus(u.subscription.status),
  ).length;

  const stats = [
    {
      label: 'Nutzer',
      value: totalUsers,
      icon: Icons.users,
      hint: 'Registrierte Konten',
    },
    {
      label: 'Analysen',
      value: totalAnalyses,
      icon: Icons.list,
      hint: 'Verarbeitete Anfragen',
    },
    {
      label: 'Aktive Abos',
      value: activeSubs,
      icon: Icons.card,
      hint: 'Laufende Abonnements',
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Administration"
        description="Nutzer, Analysen und Abonnements verwalten."
      />

      {/* Stat-Karten */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="card-surface relative overflow-hidden p-5 animate-fade-up"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand-500/10 blur-2xl"
              />
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {s.label}
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-500/20 bg-brand-500/10 text-brand-300 shadow-glow-sm">
                  <Icon width={17} height={17} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
                {s.value.toLocaleString('de-DE')}
              </p>
              <p className="mt-1 text-xs text-slate-500">{s.hint}</p>
            </div>
          );
        })}
      </div>

      {/* Nutzerliste */}
      <div className="card-surface mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">Nutzer</h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Alle Konten mit Nutzung und Abostatus.
            </p>
          </div>
          <Badge tone="neutral">{totalUsers}</Badge>
        </div>

        {/* Tabellenkopf – nur Desktop */}
        <div className="hidden grid-cols-[minmax(0,2.4fr)_0.8fr_1.2fr_1fr_auto] gap-4 border-b border-slate-800/70 px-5 py-2.5 text-xs font-medium uppercase tracking-wide text-slate-500 lg:grid">
          <span>Nutzer</span>
          <span className="text-right">Analysen</span>
          <span>Abo</span>
          <span>Letzter Upload</span>
          <span className="text-right">Aktion</span>
        </div>

        <ul className="divide-y divide-slate-800/70">
          {users.map((u) => {
            const sub = u.subscription;
            const subActive = sub ? isActiveStatus(sub.status) : false;
            const lastUpload = u.parsedRequests[0];
            return (
              <li
                key={u.id}
                className="grid grid-cols-1 gap-4 px-5 py-4 transition-colors hover:bg-ink-850/40 lg:grid-cols-[minmax(0,2.4fr)_0.8fr_1.2fr_1fr_auto] lg:items-center"
              >
                {/* Nutzer */}
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-ink-800 text-sm font-semibold text-brand-300">
                    {initials(u.name, u.email)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-white">
                        {u.name ?? u.email.split('@')[0]}
                      </span>
                      {u.role === 'ADMIN' && <Badge tone="brand">Admin</Badge>}
                      {u.isDemo && <Badge tone="neutral">Demo</Badge>}
                    </div>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                  </div>
                </div>

                {/* Analysen */}
                <div className="flex items-center gap-2 lg:justify-end">
                  <span className="text-xs text-slate-500 lg:hidden">Analysen</span>
                  <span className="text-sm font-medium tabular-nums text-slate-200">
                    {u._count.parsedRequests.toLocaleString('de-DE')}
                  </span>
                </div>

                {/* Abo */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 lg:hidden">Abo</span>
                  {sub ? (
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm text-slate-200">{sub.plan.name}</span>
                      <Badge tone={subActive ? 'success' : 'warning'}>
                        {subActive ? 'Aktiv' : 'Inaktiv'}
                      </Badge>
                    </span>
                  ) : (
                    <Badge tone="neutral">Kein Abo</Badge>
                  )}
                </div>

                {/* Letzter Upload */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 lg:hidden">Letzter Upload</span>
                  <span className="text-sm text-slate-400">
                    {lastUpload ? formatDate(lastUpload.createdAt, true) : '–'}
                  </span>
                </div>

                {/* Aktion */}
                <div className="flex items-center lg:justify-end">
                  <AdminActivateForm
                    userId={u.id}
                    currentPlanKey={u.subscription?.plan.key ?? 'free'}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {users.length === 0 && (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            Noch keine Nutzer vorhanden.
          </div>
        )}
      </div>
    </PageContainer>
  );
}
