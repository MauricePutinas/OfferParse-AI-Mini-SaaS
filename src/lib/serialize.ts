// Maps a Prisma ParsedRequest row (or its JSON form) into a plain, client-safe
// DTO. Pure (types only) so it can run on the server or the client.
import { PARSED_FIELD_KEYS, type ParsedFieldKey, type ParsedFields } from './types';

/** Client-safe usage shape (no Infinity, JSON-serialisable). */
export interface UsageDTO {
  used: number;
  /** null = unlimited */
  limit: number | null;
  unlimited: boolean;
  /** null = unlimited */
  remaining: number | null;
  isDemo: boolean;
  planKey: string;
  planName: string;
  status: string;
  window: 'lifetime' | 'month';
}

export function toUsageDTO(u: {
  used: number;
  limit: number;
  unlimited: boolean;
  remaining: number;
  isDemo: boolean;
  planKey: string;
  planName: string;
  status: string;
  window: 'lifetime' | 'month';
}): UsageDTO {
  return {
    used: u.used,
    limit: u.unlimited ? null : u.limit,
    unlimited: u.unlimited,
    remaining: u.unlimited ? null : u.remaining,
    isDemo: u.isDemo,
    planKey: u.planKey,
    planName: u.planName,
    status: u.status,
    window: u.window,
  };
}

export interface RequestDTO {
  id: string;
  title: string | null;
  source: string;
  parserMode: string;
  status: string;
  confidenceScore: number;
  missingFields: ParsedFieldKey[];
  createdAt: string;
  updatedAt: string;
  fields: ParsedFields;
  originalText: string;
}

type RawLike = {
  id: string;
  title?: string | null;
  source?: string;
  parserMode?: string;
  status?: string;
  confidenceScore?: number;
  missingFields?: string | string[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
  originalText?: string;
} & Partial<Record<ParsedFieldKey, string | null>>;

function toIso(d: Date | string | undefined): string {
  if (!d) return '';
  return typeof d === 'string' ? d : d.toISOString();
}

export function toRequestDTO(row: RawLike): RequestDTO {
  const fields = {} as ParsedFields;
  for (const key of PARSED_FIELD_KEYS) {
    fields[key] = (row[key] as string | null | undefined) ?? null;
  }
  let missing: ParsedFieldKey[] = [];
  if (Array.isArray(row.missingFields)) {
    missing = row.missingFields as ParsedFieldKey[];
  } else if (typeof row.missingFields === 'string') {
    try {
      const parsed = JSON.parse(row.missingFields);
      if (Array.isArray(parsed)) missing = parsed;
    } catch {
      missing = [];
    }
  }
  return {
    id: row.id,
    title: row.title ?? null,
    source: row.source ?? 'TEXT',
    parserMode: row.parserMode ?? 'RULE',
    status: row.status ?? 'NEW',
    confidenceScore: row.confidenceScore ?? 0,
    missingFields: missing,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
    fields,
    originalText: row.originalText ?? '',
  };
}
