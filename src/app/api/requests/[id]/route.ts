import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { updateRequestSchema } from '@/lib/parser/validation';
import { sanitizeField } from '@/lib/sanitize';
import {
  PARSED_FIELD_KEYS,
  computeMissingFields,
  emptyFields,
  type ParsedFieldKey,
  type ParsedFields,
} from '@/lib/types';

type Params = { params: Promise<{ id: string }> };

async function loadOwned(id: string, userId: string, isAdmin: boolean) {
  const request = await prisma.parsedRequest.findUnique({ where: { id } });
  if (!request) return { error: 'Nicht gefunden.', status: 404 as const, request: null };
  if (request.userId !== userId && !isAdmin) {
    return { error: 'Kein Zugriff.', status: 403 as const, request: null };
  }
  return { error: null, status: 200 as const, request };
}

export async function GET(_req: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  const { id } = await params;
  const { error, status, request } = await loadOwned(id, user.id, user.role === 'ADMIN');
  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json({ ok: true, request });
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  const { id } = await params;

  const { error, status, request } = await loadOwned(id, user.id, user.role === 'ADMIN');
  if (error || !request) return NextResponse.json({ error }, { status });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const parsed = updateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Ungültige Eingabe.' },
      { status: 400 },
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) {
    data.title = parsed.data.title ? sanitizeField(parsed.data.title, 200) : null;
  }
  if (parsed.data.status !== undefined) {
    data.status = parsed.data.status;
  }

  if (parsed.data.fields) {
    // Merge incoming edits over the stored values, then recompute missing.
    const merged: ParsedFields = emptyFields();
    for (const key of PARSED_FIELD_KEYS) {
      merged[key] = (request[key as keyof typeof request] as string | null) ?? null;
    }
    for (const key of PARSED_FIELD_KEYS) {
      const incoming = parsed.data.fields[key as ParsedFieldKey];
      if (incoming !== undefined) {
        const clean = incoming ? sanitizeField(incoming) : null;
        merged[key] = clean;
        data[key] = clean;
      }
    }
    data.missingFields = JSON.stringify(computeMissingFields(merged));
  }

  const updated = await prisma.parsedRequest.update({ where: { id }, data });
  return NextResponse.json({ ok: true, request: updated });
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  const { id } = await params;

  const { error, status, request } = await loadOwned(id, user.id, user.role === 'ADMIN');
  if (error || !request) return NextResponse.json({ error }, { status });

  await prisma.parsedRequest.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
