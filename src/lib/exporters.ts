// ──────────────────────────────────────────────────────────────────────────
// Export helpers: CSV, JSON and a human readable "Angebotsnotiz".
// ──────────────────────────────────────────────────────────────────────────
import { FIELD_DEFS, PARSED_FIELD_KEYS, type ParsedFieldKey } from './types';

/** Minimal shape an exportable record must provide. */
export interface ExportableRequest {
  id?: string;
  title?: string | null;
  source?: string;
  parserMode?: string;
  status?: string;
  confidenceScore?: number;
  missingFields?: string | string[];
  createdAt?: Date | string;
  companyName?: string | null;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  material?: string | null;
  diameter?: string | null;
  wallThickness?: string | null;
  length?: string | null;
  quantity?: string | null;
  deliveryDate?: string | null;
  standard?: string | null;
  notes?: string | null;
  originalText?: string;
}

function parseMissing(missing: string | string[] | undefined): string[] {
  if (!missing) return [];
  if (Array.isArray(missing)) return missing;
  try {
    const arr = JSON.parse(missing);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function csvEscape(value: string, sep: string): string {
  const needsQuote = value.includes(sep) || value.includes('"') || /[\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuote ? `"${escaped}"` : escaped;
}

/**
 * Build a tabular CSV from one or many records. Uses ";" separator (German
 * Excel default) and includes a UTF-8 BOM so umlauts render correctly.
 */
export function requestsToCsv(records: ExportableRequest[], sep = ';'): string {
  const metaCols: { key: keyof ExportableRequest; label: string }[] = [
    { key: 'createdAt', label: 'Erstellt' },
    { key: 'title', label: 'Titel' },
    { key: 'source', label: 'Quelle' },
  ];
  const fieldCols = PARSED_FIELD_KEYS.map((key) => ({
    key,
    label: FIELD_DEFS.find((f) => f.key === key)?.label ?? key,
  }));
  const tailCols = [
    { key: 'confidenceScore' as const, label: 'Confidence (%)' },
    { key: 'missingFields' as const, label: 'Fehlende Felder' },
  ];

  const header = [...metaCols, ...fieldCols, ...tailCols].map((c) => csvEscape(c.label, sep)).join(sep);

  const rows = records.map((rec) => {
    const cells: string[] = [];
    // Meta
    const created = rec.createdAt ? new Date(rec.createdAt).toISOString() : '';
    cells.push(csvEscape(created, sep));
    cells.push(csvEscape(rec.title ?? '', sep));
    cells.push(csvEscape(rec.source ?? '', sep));
    // Fields
    for (const { key } of fieldCols) {
      cells.push(csvEscape(String(rec[key as keyof ExportableRequest] ?? ''), sep));
    }
    // Tail
    cells.push(csvEscape(String(rec.confidenceScore ?? ''), sep));
    cells.push(csvEscape(parseMissing(rec.missingFields).join(', '), sep));
    return cells.join(sep);
  });

  return '﻿' + [header, ...rows].join('\r\n');
}

/** Clean JSON representation (one record). */
export function requestToJson(rec: ExportableRequest): Record<string, unknown> {
  const fields: Record<string, string | null> = {};
  for (const key of PARSED_FIELD_KEYS) {
    fields[key] = (rec[key as keyof ExportableRequest] as string | null | undefined) ?? null;
  }
  return {
    id: rec.id,
    title: rec.title ?? null,
    source: rec.source ?? 'TEXT',
    parserMode: rec.parserMode ?? 'RULE',
    status: rec.status ?? 'NEW',
    confidenceScore: rec.confidenceScore ?? 0,
    missingFields: parseMissing(rec.missingFields),
    createdAt: rec.createdAt ? new Date(rec.createdAt).toISOString() : null,
    fields,
  };
}

/** Human-readable offer note ("Angebotsnotiz") for copy/paste. */
export function requestToNote(rec: ExportableRequest): string {
  const lines: string[] = [];
  const L = (key: ParsedFieldKey) => FIELD_DEFS.find((f) => f.key === key)?.label ?? key;
  const v = (key: ParsedFieldKey) => (rec[key as keyof ExportableRequest] as string | null) ?? null;

  lines.push('ANGEBOTSNOTIZ – OfferParse AI');
  lines.push('────────────────────────────');
  if (v('companyName')) lines.push(`Kunde: ${v('companyName')}`);
  if (v('contactName')) lines.push(`Ansprechpartner: ${v('contactName')}`);
  if (v('email')) lines.push(`E-Mail: ${v('email')}`);
  if (v('phone')) lines.push(`Telefon: ${v('phone')}`);
  lines.push('');
  lines.push('Anfrage:');
  if (v('material')) lines.push(`  • Material: ${v('material')}`);
  if (v('diameter')) lines.push(`  • Durchmesser: ${v('diameter')}`);
  if (v('wallThickness')) lines.push(`  • Wandstärke: ${v('wallThickness')}`);
  if (v('length')) lines.push(`  • Länge: ${v('length')}`);
  if (v('quantity')) lines.push(`  • Menge: ${v('quantity')}`);
  if (v('standard')) lines.push(`  • Norm: ${v('standard')}`);
  if (v('deliveryDate')) lines.push(`  • Liefertermin: ${v('deliveryDate')}`);
  if (v('notes')) {
    lines.push('');
    lines.push(`Bemerkungen: ${v('notes')}`);
  }

  const missing = parseMissing(rec.missingFields);
  if (missing.length > 0) {
    lines.push('');
    lines.push('Noch offen / nachzufragen:');
    for (const key of missing) {
      lines.push(`  • ${L(key as ParsedFieldKey)}`);
    }
  }
  lines.push('');
  lines.push(`Erkennungsqualität: ${rec.confidenceScore ?? 0}%`);
  return lines.join('\n');
}
