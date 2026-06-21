// ──────────────────────────────────────────────────────────────────────────
// Zod validation schemas for parser input and request editing.
// ──────────────────────────────────────────────────────────────────────────
import { z } from 'zod';
import { PARSED_FIELD_KEYS, type ParsedFieldKey, type ParsedFields } from '../types';
import { MAX_INPUT_CHARS } from '../sanitize';

export const SOURCE_VALUES = ['TEXT', 'EMAIL', 'PDF', 'FILE'] as const;
export const MODE_VALUES = ['RULE', 'AI'] as const;
export const STATUS_VALUES = ['NEW', 'REVIEWED', 'QUOTED'] as const;

/** Input for POST /api/parse */
export const parseInputSchema = z.object({
  text: z
    .string({ required_error: 'Text ist erforderlich.' })
    .trim()
    .min(1, 'Bitte fügen Sie einen Text ein.')
    .max(MAX_INPUT_CHARS, 'Der Text ist zu lang.'),
  source: z.enum(SOURCE_VALUES).optional().default('TEXT'),
  mode: z.enum(MODE_VALUES).optional().default('RULE'),
  title: z.string().trim().max(200).optional(),
  save: z.boolean().optional().default(true),
});

export type ParseInput = z.infer<typeof parseInputSchema>;

/** Per-field editable values (all optional, nullable strings). */
const fieldShape = PARSED_FIELD_KEYS.reduce(
  (acc, key) => {
    acc[key] = z.string().max(2000).nullable().optional();
    return acc;
  },
  {} as Record<ParsedFieldKey, z.ZodTypeAny>,
);

export const fieldsSchema = z.object(fieldShape);

/** Input for PATCH /api/requests/[id] */
export const updateRequestSchema = z.object({
  title: z.string().trim().max(200).nullable().optional(),
  status: z.enum(STATUS_VALUES).optional(),
  fields: fieldsSchema.partial().optional(),
});

export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;

/** Auth schemas */
export const registerSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email('Bitte gültige E-Mail-Adresse angeben.'),
  password: z.string().min(6, 'Mindestens 6 Zeichen.').max(200),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Bitte gültige E-Mail-Adresse angeben.'),
  password: z.string().min(1, 'Passwort erforderlich.').max(200),
});

/** Light validators reused by the parser for confidence scoring. */
export function looksLikeEmail(v: string | null): boolean {
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

export function looksLikePhone(v: string | null): boolean {
  if (!v) return false;
  const digits = v.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

/** Coerce an arbitrary partial object into a clean ParsedFields map. */
export function coerceFields(input: Partial<Record<ParsedFieldKey, unknown>>): ParsedFields {
  const out = {} as ParsedFields;
  for (const key of PARSED_FIELD_KEYS) {
    const v = input[key];
    if (typeof v === 'string') {
      const trimmed = v.trim();
      out[key] = trimmed.length ? trimmed : null;
    } else {
      out[key] = null;
    }
  }
  return out;
}
