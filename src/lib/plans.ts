// ──────────────────────────────────────────────────────────────────────────
// Plan catalogue (single source of truth for seed + pricing UI + quota logic).
// ──────────────────────────────────────────────────────────────────────────

export interface PlanDef {
  key: 'free' | 'starter' | 'pro' | 'business';
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  /** Monthly analysis quota. null = unlimited. */
  monthlyQuota: number | null;
  sortOrder: number;
  /** Env var holding the public Lemon Squeezy checkout link (if configured). */
  checkoutEnv?: string;
  /** Env var holding the Lemon Squeezy variant id (if configured). */
  variantEnv?: string;
  highlights: string[];
  featured?: boolean;
}

/** Free / demo tier: no subscription needed, hard cap of 5 analyses. */
export const DEMO_ANALYSIS_LIMIT = 5;

export const PLAN_DEFS: PlanDef[] = [
  {
    key: 'free',
    name: 'Demo',
    description: 'Zum Ausprobieren – ganz ohne Zahlung.',
    priceCents: 0,
    currency: 'EUR',
    monthlyQuota: DEMO_ANALYSIS_LIMIT,
    sortOrder: 0,
    highlights: [
      `${DEMO_ANALYSIS_LIMIT} Analysen insgesamt`,
      'Regelbasierter Parser',
      'CSV- & JSON-Export',
    ],
  },
  {
    key: 'starter',
    name: 'Starter',
    description: 'Für kleine Betriebe mit überschaubarem Anfragevolumen.',
    priceCents: 1900,
    currency: 'EUR',
    monthlyQuota: 100,
    sortOrder: 1,
    checkoutEnv: 'NEXT_PUBLIC_LEMON_CHECKOUT_STARTER',
    variantEnv: 'LEMON_SQUEEZY_VARIANT_STARTER',
    highlights: ['100 Analysen / Monat', 'Verlauf & Suche', 'Export & Angebotsnotiz', 'E-Mail-Support'],
  },
  {
    key: 'pro',
    name: 'Pro',
    description: 'Für Vertrieb & Einkauf mit täglichem Anfrageaufkommen.',
    priceCents: 4900,
    currency: 'EUR',
    monthlyQuota: 500,
    sortOrder: 2,
    checkoutEnv: 'NEXT_PUBLIC_LEMON_CHECKOUT_PRO',
    variantEnv: 'LEMON_SQUEEZY_VARIANT_PRO',
    highlights: ['500 Analysen / Monat', 'Alles aus Starter', 'Vorbereitete KI-Erkennung', 'Priorisierter Support'],
    featured: true,
  },
  {
    key: 'business',
    name: 'Business',
    description: 'Für Teams mit hohem Volumen – unbegrenzt.',
    priceCents: 9900,
    currency: 'EUR',
    monthlyQuota: null,
    sortOrder: 3,
    checkoutEnv: 'NEXT_PUBLIC_LEMON_CHECKOUT_BUSINESS',
    variantEnv: 'LEMON_SQUEEZY_VARIANT_BUSINESS',
    highlights: ['Unbegrenzte Analysen', 'Alles aus Pro', 'Mehrere Nutzer (geplant)', 'Onboarding-Hilfe'],
  },
];

export const PLAN_BY_KEY: Record<string, PlanDef> = PLAN_DEFS.reduce(
  (acc, p) => {
    acc[p.key] = p;
    return acc;
  },
  {} as Record<string, PlanDef>,
);

export function formatPrice(priceCents: number, currency = 'EUR'): string {
  if (priceCents === 0) return '0 €';
  const value = priceCents / 100;
  const symbol = currency === 'EUR' ? '€' : currency;
  return `${value.toLocaleString('de-DE', { minimumFractionDigits: 0 })} ${symbol}`;
}

/** Map a Lemon Squeezy variant id back to a plan key (for webhook handling). */
export function planKeyForVariant(variantId: string | null | undefined): string | null {
  if (!variantId) return null;
  for (const p of PLAN_DEFS) {
    if (p.variantEnv && process.env[p.variantEnv] && process.env[p.variantEnv] === variantId) {
      return p.key;
    }
  }
  return null;
}

/** Subscription statuses that grant full (paid) access. */
export const ACTIVE_SUBSCRIPTION_STATUSES = ['active', 'on_trial'];

export function isActiveStatus(status: string | null | undefined): boolean {
  return !!status && ACTIVE_SUBSCRIPTION_STATUSES.includes(status);
}
