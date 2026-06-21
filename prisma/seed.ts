// ──────────────────────────────────────────────────────────────────────────
// Seed script: plans, demo/admin/regular users, subscriptions and parsed
// sample requests. Run with `npm run db:seed` (or `npm run setup`).
// ──────────────────────────────────────────────────────────────────────────
import { PrismaClient } from '@prisma/client';
import { randomBytes, scryptSync } from 'crypto';
import { PLAN_DEFS } from '../src/lib/plans';
import { SAMPLE_REQUESTS } from '../src/lib/demo/sampleRequests';
import { ruleBasedParse } from '../src/lib/parser/ruleBasedParser';

const prisma = new PrismaClient();

function hashPasswordSync(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  console.log('🌱 Seeding OfferParse AI …');

  // 1) Plans -----------------------------------------------------------------
  for (const plan of PLAN_DEFS) {
    await prisma.plan.upsert({
      where: { key: plan.key },
      update: {
        name: plan.name,
        description: plan.description,
        priceCents: plan.priceCents,
        currency: plan.currency,
        monthlyQuota: plan.monthlyQuota,
        sortOrder: plan.sortOrder,
        lemonVariantId: plan.variantEnv ? process.env[plan.variantEnv] ?? null : null,
      },
      create: {
        key: plan.key,
        name: plan.name,
        description: plan.description,
        priceCents: plan.priceCents,
        currency: plan.currency,
        monthlyQuota: plan.monthlyQuota,
        sortOrder: plan.sortOrder,
        lemonVariantId: plan.variantEnv ? process.env[plan.variantEnv] ?? null : null,
      },
    });
  }
  console.log(`   ✓ ${PLAN_DEFS.length} Pläne`);

  const proPlan = await prisma.plan.findUniqueOrThrow({ where: { key: 'pro' } });
  const businessPlan = await prisma.plan.findUniqueOrThrow({ where: { key: 'business' } });

  // 2) Users -----------------------------------------------------------------
  const demo = await prisma.user.upsert({
    where: { email: 'demo@offerparse.ai' },
    update: {},
    create: {
      email: 'demo@offerparse.ai',
      name: 'Demo Nutzer',
      role: 'USER',
      isDemo: true,
      passwordHash: hashPasswordSync('demo1234'),
    },
  });

  const max = await prisma.user.upsert({
    where: { email: 'max@betrieb.de' },
    update: {},
    create: {
      email: 'max@betrieb.de',
      name: 'Max Vertrieb',
      role: 'USER',
      passwordHash: hashPasswordSync('max12345'),
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@offerparse.ai' },
    update: {},
    create: {
      email: 'admin@offerparse.ai',
      name: 'Admin',
      role: 'ADMIN',
      passwordHash: hashPasswordSync('admin1234'),
    },
  });
  console.log('   ✓ 3 Nutzer (demo / max / admin)');

  // 3) Subscriptions ---------------------------------------------------------
  // The demo user must stay in demo mode (no subscription) so the 5-analysis
  // limit is demonstrable. Clear any leftover subscription.
  await prisma.subscription.deleteMany({ where: { userId: demo.id } });

  const now = new Date();
  const inAMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await prisma.subscription.upsert({
    where: { userId: max.id },
    update: { status: 'active', planId: proPlan.id, currentPeriodEnd: inAMonth },
    create: {
      userId: max.id,
      planId: proPlan.id,
      status: 'active',
      currentPeriodEnd: inAMonth,
      renewsAt: inAMonth,
    },
  });

  await prisma.subscription.upsert({
    where: { userId: admin.id },
    update: { status: 'active', planId: businessPlan.id, manualOverride: true, currentPeriodEnd: inAMonth },
    create: {
      userId: admin.id,
      planId: businessPlan.id,
      status: 'active',
      manualOverride: true,
      currentPeriodEnd: inAMonth,
      renewsAt: inAMonth,
    },
  });
  console.log('   ✓ Subscriptions (max=Pro, admin=Business)');

  // 4) Parsed sample requests ------------------------------------------------
  // Distribute the 5 demo samples across users so every screen has data and the
  // demo user still has room left under its 5-analysis demo cap.
  const assignment: { userId: string; sampleKeys: string[] }[] = [
    { userId: demo.id, sampleKeys: ['metallrohr', 'unvollstaendig'] },
    { userId: max.id, sampleKeys: ['handwerker', 'maschinenbau'] },
    { userId: admin.id, sampleKeys: ['chaotisch'] },
  ];

  // Clear previously seeded requests so re-seeding stays idempotent.
  await prisma.parsedRequest.deleteMany({
    where: { userId: { in: [demo.id, max.id, admin.id] } },
  });

  let count = 0;
  for (const { userId, sampleKeys } of assignment) {
    for (const key of sampleKeys) {
      const sample = SAMPLE_REQUESTS.find((s) => s.key === key);
      if (!sample) continue;
      const result = ruleBasedParse(sample.text);
      await prisma.parsedRequest.create({
        data: {
          userId,
          title: sample.title,
          source: sample.source,
          parserMode: 'RULE',
          originalText: sample.text,
          companyName: result.fields.companyName,
          contactName: result.fields.contactName,
          email: result.fields.email,
          phone: result.fields.phone,
          material: result.fields.material,
          diameter: result.fields.diameter,
          wallThickness: result.fields.wallThickness,
          length: result.fields.length,
          quantity: result.fields.quantity,
          deliveryDate: result.fields.deliveryDate,
          standard: result.fields.standard,
          notes: result.fields.notes,
          missingFields: JSON.stringify(result.missingFields),
          confidenceScore: result.confidenceScore,
          status: result.missingFields.length > 0 ? 'NEW' : 'REVIEWED',
        },
      });
      count++;
    }
  }
  console.log(`   ✓ ${count} Beispiel-Anfragen`);

  console.log('\n✅ Seed abgeschlossen.\n');
  console.log('   Logins:');
  console.log('   • demo@offerparse.ai  / demo1234   (Demo, 5-Analysen-Limit)');
  console.log('   • max@betrieb.de      / max12345   (Pro-Abo)');
  console.log('   • admin@offerparse.ai / admin1234  (Admin, Business-Abo)\n');
}

main()
  .catch((e) => {
    console.error('Seed-Fehler:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
