// ──────────────────────────────────────────────────────────────────────────
// Lemon Squeezy integration helpers (placeholders, no secrets in code).
// Billing runs in "demo mode" until the env vars are filled in.
// ──────────────────────────────────────────────────────────────────────────
import { createHmac, timingSafeEqual } from 'crypto';
import { PLAN_DEFS } from './plans';

export function isBillingConfigured(): boolean {
  return Boolean(process.env.LEMON_SQUEEZY_API_KEY && process.env.LEMON_SQUEEZY_STORE_ID);
}

/** Public checkout link for a plan key, or null if not configured yet. */
export function checkoutUrlFor(planKey: string): string | null {
  const plan = PLAN_DEFS.find((p) => p.key === planKey);
  if (!plan?.checkoutEnv) return null;
  const url = process.env[plan.checkoutEnv];
  return url && url.length > 0 ? url : null;
}

/**
 * Verify the X-Signature header of a Lemon Squeezy webhook against the raw body.
 * Returns false when no secret is configured (so demo deployments stay safe).
 */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const digest = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  try {
    const a = Buffer.from(digest, 'hex');
    const b = Buffer.from(signature, 'hex');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

// ── Webhook payload typing (subset we care about) ───────────────────────────

export interface LemonWebhookPayload {
  meta?: {
    event_name?: string;
    custom_data?: { user_id?: string; userId?: string };
  };
  data?: {
    id?: string;
    type?: string;
    attributes?: {
      status?: string;
      user_email?: string;
      customer_id?: number | string;
      order_id?: number | string;
      variant_id?: number | string;
      renews_at?: string | null;
      ends_at?: string | null;
      [k: string]: unknown;
    };
  };
}

/** Map a Lemon Squeezy subscription status to our internal status string. */
export function mapLemonStatus(status: string | undefined): string {
  switch (status) {
    case 'active':
      return 'active';
    case 'on_trial':
      return 'on_trial';
    case 'past_due':
      return 'past_due';
    case 'cancelled':
      return 'cancelled';
    case 'expired':
    case 'unpaid':
      return 'expired';
    case 'paused':
      return 'inactive';
    default:
      return 'inactive';
  }
}
