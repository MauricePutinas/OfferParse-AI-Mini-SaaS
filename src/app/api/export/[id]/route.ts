import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { requestToJson, requestToNote, requestsToCsv } from '@/lib/exporters';

type Params = { params: Promise<{ id: string }> };

function slugify(value: string | null | undefined, fallback: string): string {
  const base = (value ?? fallback).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return base.slice(0, 40) || fallback;
}

export async function GET(req: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });

  const { id } = await params;
  const url = new URL(req.url);
  const format = (url.searchParams.get('format') ?? 'json').toLowerCase();

  const request = await prisma.parsedRequest.findUnique({ where: { id } });
  if (!request) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  if (request.userId !== user.id && user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Kein Zugriff.' }, { status: 403 });
  }

  const name = slugify(request.companyName || request.title, 'anfrage');
  let formatLog: 'CSV' | 'JSON' | 'NOTE' = 'JSON';
  let responseBody: string;
  let contentType: string;
  let filename: string;

  if (format === 'csv') {
    formatLog = 'CSV';
    responseBody = requestsToCsv([request]);
    contentType = 'text/csv; charset=utf-8';
    filename = `offerparse-${name}.csv`;
  } else if (format === 'note') {
    formatLog = 'NOTE';
    responseBody = requestToNote(request);
    contentType = 'text/plain; charset=utf-8';
    filename = `offerparse-${name}.txt`;
  } else {
    formatLog = 'JSON';
    responseBody = JSON.stringify(requestToJson(request), null, 2);
    contentType = 'application/json; charset=utf-8';
    filename = `offerparse-${name}.json`;
  }

  // Audit log (best effort).
  await prisma.exportLog
    .create({ data: { userId: user.id, parsedRequestId: request.id, format: formatLog } })
    .catch(() => undefined);

  return new NextResponse(responseBody, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
