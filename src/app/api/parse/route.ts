import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { parseRequest } from '@/lib/parser';
import { parseInputSchema } from '@/lib/parser/validation';
import { sanitizeText } from '@/lib/sanitize';
import { canAnalyze, getUsage } from '@/lib/usage';
import { toUsageDTO } from '@/lib/serialize';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const parsed = parseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Ungültige Eingabe.' },
      { status: 400 },
    );
  }

  const { source, mode, title, save } = parsed.data;
  const text = sanitizeText(parsed.data.text);
  if (!text) {
    return NextResponse.json({ error: 'Bitte fügen Sie einen Text ein.' }, { status: 400 });
  }

  // Enforce demo / plan limit only when the analysis is actually stored.
  if (save && !(await canAnalyze(user.id))) {
    const usage = await getUsage(user.id);
    return NextResponse.json(
      {
        error:
          'Analyse-Limit erreicht. Bitte wählen Sie einen Tarif, um weitere Anfragen zu verarbeiten.',
        usage: toUsageDTO(usage),
        limitReached: true,
      },
      { status: 403 },
    );
  }

  const result = await parseRequest(text, { mode });

  if (!save) {
    // Preview only – not persisted, does not count against the quota.
    return NextResponse.json({ ok: true, preview: true, result });
  }

  const request = await prisma.parsedRequest.create({
    data: {
      userId: user.id,
      title: title || result.fields.companyName || 'Neue Anfrage',
      source,
      parserMode: result.parserMode,
      originalText: text,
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
      status: 'NEW',
    },
  });

  const usage = await getUsage(user.id);
  return NextResponse.json({ ok: true, request, usage: toUsageDTO(usage) });
}
