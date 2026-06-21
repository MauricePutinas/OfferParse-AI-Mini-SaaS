import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const schema = z.object({
  userId: z.string().min(1),
  planKey: z.enum(['free', 'starter', 'pro', 'business']),
  status: z.enum(['active', 'inactive', 'cancelled']).optional().default('active'),
});

export async function POST(req: Request) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Kein Zugriff.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Ungültige Eingabe.' }, { status: 400 });
  }
  const { userId, planKey, status } = parsed.data;

  const targetUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!targetUser) return NextResponse.json({ error: 'Nutzer nicht gefunden.' }, { status: 404 });

  // "free" or "inactive" means: remove paid access.
  if (planKey === 'free' || status === 'inactive') {
    await prisma.subscription.deleteMany({ where: { userId } });
    return NextResponse.json({ ok: true, deactivated: true });
  }

  const plan = await prisma.plan.findUnique({ where: { key: planKey } });
  if (!plan) return NextResponse.json({ error: 'Plan nicht gefunden.' }, { status: 404 });

  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await prisma.subscription.upsert({
    where: { userId },
    update: { planId: plan.id, status, manualOverride: true, currentPeriodEnd: periodEnd },
    create: {
      userId,
      planId: plan.id,
      status,
      manualOverride: true,
      currentPeriodEnd: periodEnd,
    },
  });

  return NextResponse.json({ ok: true });
}
