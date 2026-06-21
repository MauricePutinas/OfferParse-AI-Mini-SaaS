import Link from 'next/link';
import { PLAN_DEFS, formatPrice } from '@/lib/plans';
import { checkoutUrlFor } from '@/lib/lemonsqueezy';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/ui/icons';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function PricingCards({
  variant = 'marketing',
  currentPlanKey,
}: {
  variant?: 'marketing' | 'billing';
  currentPlanKey?: string;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {PLAN_DEFS.map((plan) => {
        const isCurrent = currentPlanKey === plan.key;
        const checkout = plan.key === 'free' ? null : checkoutUrlFor(plan.key);
        const featured = plan.featured;

        return (
          <div
            key={plan.key}
            className={cn(
              'relative flex flex-col rounded-2xl border p-6 transition',
              featured
                ? 'border-brand-500/40 bg-gradient-to-b from-brand-500/[0.07] to-transparent shadow-glow-sm'
                : 'border-slate-800 bg-ink-850/60',
              isCurrent && 'ring-2 ring-brand-500/40',
            )}
          >
            {featured && (
              <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-brand-400 to-accent-500 px-3 py-1 text-[11px] font-semibold text-ink-950">
                Beliebt
              </span>
            )}
            {isCurrent && (
              <span className="absolute -top-3 right-6">
                <Badge tone="success">Aktiv</Badge>
              </span>
            )}

            <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
            <p className="mt-1 min-h-[40px] text-sm text-slate-400">{plan.description}</p>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-white">{formatPrice(plan.priceCents)}</span>
              {plan.priceCents > 0 && <span className="text-sm text-slate-500">/Monat</span>}
            </div>

            <div className="mt-2 text-sm font-medium text-brand-300">
              {plan.monthlyQuota === null
                ? 'Unbegrenzte Analysen'
                : `${plan.monthlyQuota.toLocaleString('de-DE')} Analysen${
                    plan.key === 'free' ? ' (Demo)' : '/Monat'
                  }`}
            </div>

            <ul className="mt-5 flex-1 space-y-2.5">
              {plan.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-slate-300">
                  <Icons.check width={16} height={16} className="mt-0.5 shrink-0 text-brand-400" />
                  {h}
                </li>
              ))}
            </ul>

            <div className="mt-6">
              {variant === 'marketing' ? (
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: featured ? 'primary' : 'outline' }),
                    'w-full',
                  )}
                >
                  {plan.key === 'free' ? 'Demo starten' : 'Jetzt testen'}
                </Link>
              ) : plan.key === 'free' ? (
                <span
                  className={cn(buttonVariants({ variant: 'outline' }), 'w-full cursor-default opacity-60')}
                >
                  Basis-Tarif
                </span>
              ) : checkout ? (
                <a
                  href={checkout}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: featured ? 'primary' : 'outline' }),
                    'w-full',
                  )}
                >
                  {isCurrent ? 'Verwalten' : 'Auswählen'}
                </a>
              ) : (
                <span
                  className={cn(
                    buttonVariants({ variant: 'secondary' }),
                    'w-full cursor-not-allowed opacity-70',
                  )}
                  title="Lemon-Squeezy-Checkout-Link in .env hinterlegen"
                >
                  Checkout vorbereiten
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
