import { getCurrentUser } from '@/lib/auth';
import { getUsage } from '@/lib/usage';
import { prisma } from '@/lib/db';
import { isBillingConfigured } from '@/lib/lemonsqueezy';
import { isActiveStatus } from '@/lib/plans';
import { cn, formatDate } from '@/lib/utils';
import { PageContainer, PageHeader } from '@/components/app/PageHeader';
import { PricingCards } from '@/components/PricingCards';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/ui/icons';

export const dynamic = 'force-dynamic';

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Was passiert nach dem Demo-Limit?',
    a: 'Im Demo-Modus stehen Ihnen 5 Analysen kostenlos zur Verfügung. Danach wählen Sie einen passenden Tarif, um weitere Anfragen zu analysieren – Ihr bisheriger Verlauf bleibt selbstverständlich erhalten.',
  },
  {
    q: 'Kann ich jederzeit kündigen?',
    a: 'Ja. Ihr Abonnement ist monatlich kündbar. Die Verwaltung und Kündigung erfolgt bequem über das Kundenportal von Lemon Squeezy – ganz ohne Mindestlaufzeit.',
  },
  {
    q: 'Wie wird abgerechnet?',
    a: 'Die Abrechnung läuft monatlich und sicher über unseren Zahlungsdienstleister Lemon Squeezy. Sie erhalten für jede Zahlung automatisch eine ordnungsgemäße Rechnung.',
  },
];

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const usage = await getUsage(user.id);
  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
    include: { plan: true },
  });
  const configured = isBillingConfigured();

  const active = isActiveStatus(usage.status);

  // Progress (only relevant when a finite limit exists).
  const limit = usage.unlimited ? null : usage.limit;
  const used = usage.used;
  const pct =
    limit && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const windowLabel =
    usage.window === 'lifetime' ? '(Demo gesamt)' : '(diesen Monat)';

  return (
    <PageContainer>
      <PageHeader
        title="Abo & Tarife"
        description="Verwalten Sie Ihr Abonnement und Ihr Analyse-Kontingent."
      />

      {/* 1) Aktueller Status ----------------------------------------------- */}
      <section className="card-surface mt-6 overflow-hidden">
        <div className="relative grid gap-6 p-6 sm:grid-cols-2 sm:p-7">
          {/* dezenter Glow im Hintergrund */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl"
          />

          {/* Plan + Status */}
          <div className="relative">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Aktueller Tarif
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                {usage.planName}
              </h2>
              {active ? (
                <Badge tone="success">
                  <Icons.checkCircle width={13} height={13} />
                  Aktiv
                </Badge>
              ) : usage.isDemo ? (
                <Badge tone="warning">Demo</Badge>
              ) : (
                <Badge tone="neutral">Inaktiv</Badge>
              )}
            </div>

            <div className="mt-4 space-y-1.5 text-sm">
              {subscription?.currentPeriodEnd && (
                <p className="flex items-center gap-2 text-slate-400">
                  <Icons.calendar width={14} height={14} className="text-slate-500" />
                  Verlängert am {formatDate(subscription.currentPeriodEnd)}
                </p>
              )}
              {subscription?.manualOverride && (
                <p className="flex items-center gap-2 text-brand-300">
                  <Icons.shield width={14} height={14} className="text-brand-400" />
                  Manuell aktiviert
                </p>
              )}
            </div>
          </div>

          {/* Nutzung */}
          <div className="relative flex flex-col justify-center rounded-xl border border-slate-800 bg-ink-900/60 p-5">
            {usage.unlimited ? (
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500/12 text-brand-300">
                  <Icons.zap width={18} height={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Unbegrenzte Analysen</p>
                  <p className="text-xs text-slate-400">Kein monatliches Limit</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-medium text-slate-300">Analyse-Kontingent</p>
                  <p className="text-xs text-slate-500">{pct}%</p>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink-800">
                  <div
                    className={cn(
                      'h-full rounded-full bg-gradient-to-r from-brand-400 to-accent-500 transition-all',
                      pct >= 100 && 'from-amber-400 to-red-500',
                    )}
                    style={{ width: `${Math.max(pct, used > 0 ? 6 : 0)}%` }}
                  />
                </div>
                <p className="mt-2.5 text-sm text-slate-400">
                  <span className="font-semibold text-white">{used}</span> von{' '}
                  <span className="font-semibold text-white">{limit}</span> Analysen genutzt{' '}
                  <span className="text-slate-500">{windowLabel}</span>
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2) Demo-Abrechnungshinweis ---------------------------------------- */}
      {!configured && (
        <div className="mt-5 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4 sm:p-5">
          <Icons.alert
            width={20}
            height={20}
            className="mt-0.5 shrink-0 text-amber-400"
          />
          <div className="text-sm leading-relaxed text-amber-100/90">
            <p className="font-semibold text-amber-200">Demo-Abrechnungsmodus aktiv.</p>
            <p className="mt-1">
              Hinterlegen Sie Ihre Lemon-Squeezy-Schlüssel (
              <code className="rounded bg-ink-950/60 px-1.5 py-0.5 font-mono text-[12px] text-amber-200">
                LEMON_SQUEEZY_API_KEY
              </code>
              , Checkout-Links) in der{' '}
              <code className="rounded bg-ink-950/60 px-1.5 py-0.5 font-mono text-[12px] text-amber-200">
                .env
              </code>
              , um echte Checkouts zu aktivieren.
            </p>
            <p className="mt-1.5 text-amber-100/70">
              Webhook-URL:{' '}
              <code className="rounded bg-ink-950/60 px-1.5 py-0.5 font-mono text-[12px] text-amber-200">
                /api/webhooks/lemon-squeezy
              </code>
            </p>
          </div>
        </div>
      )}

      {/* 3) Tarife --------------------------------------------------------- */}
      <section className="mt-10">
        <div className="mb-5">
          <h2 className="text-lg font-semibold tracking-tight text-white">Tarif wählen</h2>
          <p className="mt-1 text-sm text-slate-400">
            Wechseln Sie jederzeit den Tarif – jederzeit kündbar, ohne Mindestlaufzeit.
          </p>
        </div>
        <PricingCards variant="billing" currentPlanKey={usage.planKey} />
      </section>

      {/* 4) FAQ ------------------------------------------------------------ */}
      <section className="mt-12">
        <h2 className="text-lg font-semibold tracking-tight text-white">Häufige Fragen</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {FAQ.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-800 bg-ink-850/60 p-5 transition hover:border-slate-700"
            >
              <h3 className="flex items-start gap-2 text-sm font-semibold text-white">
                <Icons.sparkles
                  width={15}
                  height={15}
                  className="mt-0.5 shrink-0 text-brand-400"
                />
                {item.q}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
