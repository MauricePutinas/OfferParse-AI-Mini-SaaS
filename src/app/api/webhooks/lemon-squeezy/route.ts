import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import {
  mapLemonStatus,
  verifyWebhookSignature,
  type LemonWebhookPayload,
} from '@/lib/lemonsqueezy';
import { planKeyForVariant } from '@/lib/plans';

// Lemon Squeezy posts subscription lifecycle events here.
// Configure the endpoint + signing secret in your Lemon Squeezy dashboard:
//   Settings → Webhooks → URL: https://<your-app>/api/webhooks/lemon-squeezy
// and set LEMON_SQUEEZY_WEBHOOK_SECRET to the same value.
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-signature');

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Ungültige Signatur.' }, { status: 401 });
  }

  let payload: LemonWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Ungültiges JSON.' }, { status: 400 });
  }

  const eventName = payload.meta?.event_name ?? '';
  const attrs = payload.data?.attributes ?? {};

  // Identify the user: prefer custom_data.user_id passed at checkout, else email.
  const userId = payload.meta?.custom_data?.user_id ?? payload.meta?.custom_data?.userId;
  let user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  if (!user && attrs.user_email) {
    user = await prisma.user.findUnique({ where: { email: String(attrs.user_email) } });
  }
  if (!user) {
    // Acknowledge so Lemon Squeezy doesn't retry forever; nothing to update.
    return NextResponse.json({ ok: true, ignored: 'unknown user' });
  }

  const variantId = attrs.variant_id != null ? String(attrs.variant_id) : null;
  const planKey = planKeyForVariant(variantId) ?? 'pro';
  const plan = await prisma.plan.findUnique({ where: { key: planKey } });
  if (!plan) return NextResponse.json({ ok: true, ignored: 'unknown plan' });

  const status = eventName.includes('subscription')
    ? mapLemonStatus(attrs.status)
    : 'active';
  const renewsAt = attrs.renews_at ? new Date(String(attrs.renews_at)) : null;

  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {
      planId: plan.id,
      status,
      lemonSubscriptionId: payload.data?.id ?? null,
      lemonCustomerId: attrs.customer_id != null ? String(attrs.customer_id) : null,
      lemonVariantId: variantId,
      lemonOrderId: attrs.order_id != null ? String(attrs.order_id) : null,
      currentPeriodEnd: renewsAt,
      renewsAt,
      manualOverride: false,
    },
    create: {
      userId: user.id,
      planId: plan.id,
      status,
      lemonSubscriptionId: payload.data?.id ?? null,
      lemonCustomerId: attrs.customer_id != null ? String(attrs.customer_id) : null,
      lemonVariantId: variantId,
      lemonOrderId: attrs.order_id != null ? String(attrs.order_id) : null,
      currentPeriodEnd: renewsAt,
      renewsAt,
    },
  });

  return NextResponse.json({ ok: true, event: eventName, status });
}
