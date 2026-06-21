import { prisma } from './db';
import { DEMO_ANALYSIS_LIMIT, isActiveStatus } from './plans';

export interface UsageInfo {
  /** Analyses counted in the current period. */
  used: number;
  /** Allowed analyses (Infinity if unlimited). */
  limit: number;
  unlimited: boolean;
  remaining: number;
  /** True if the user has no active paid subscription (demo mode). */
  isDemo: boolean;
  planKey: string;
  planName: string;
  status: string;
  /** Window the count refers to: "lifetime" (demo) or "month". */
  window: 'lifetime' | 'month';
}

function startOfMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
}

/**
 * Computes how many analyses a user has used and how many they may run.
 * - With an active subscription: monthly quota of the plan (null = unlimited).
 * - Without a subscription: a lifetime cap of {@link DEMO_ANALYSIS_LIMIT}.
 */
export async function getUsage(userId: string): Promise<UsageInfo> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true },
  });

  const active = subscription && isActiveStatus(subscription.status);

  if (active && subscription) {
    const quota = subscription.plan.monthlyQuota; // null = unlimited
    const unlimited = quota === null;
    const used = await prisma.parsedRequest.count({
      where: { userId, createdAt: { gte: startOfMonth() } },
    });
    const limit = unlimited ? Infinity : quota;
    return {
      used,
      limit,
      unlimited,
      remaining: unlimited ? Infinity : Math.max(0, limit - used),
      isDemo: false,
      planKey: subscription.plan.key,
      planName: subscription.plan.name,
      status: subscription.status,
      window: 'month',
    };
  }

  // Demo mode: lifetime cap.
  const used = await prisma.parsedRequest.count({ where: { userId } });
  return {
    used,
    limit: DEMO_ANALYSIS_LIMIT,
    unlimited: false,
    remaining: Math.max(0, DEMO_ANALYSIS_LIMIT - used),
    isDemo: true,
    planKey: 'free',
    planName: 'Demo',
    status: subscription?.status ?? 'inactive',
    window: 'lifetime',
  };
}

export async function canAnalyze(userId: string): Promise<boolean> {
  const usage = await getUsage(userId);
  return usage.unlimited || usage.remaining > 0;
}
