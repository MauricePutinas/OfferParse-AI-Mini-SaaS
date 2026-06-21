// ──────────────────────────────────────────────────────────────────────────
// Shared domain types & field definitions.
// This is the single source of truth used by the parser, the API and the UI.
// ──────────────────────────────────────────────────────────────────────────

export type ParserMode = 'RULE' | 'AI';
export type RequestSource = 'TEXT' | 'EMAIL' | 'PDF' | 'FILE';
export type RequestStatus = 'NEW' | 'REVIEWED' | 'QUOTED';

/** Canonical list of fields the parser extracts. Order = display order. */
export const PARSED_FIELD_KEYS = [
  'companyName',
  'contactName',
  'email',
  'phone',
  'material',
  'diameter',
  'wallThickness',
  'length',
  'quantity',
  'deliveryDate',
  'standard',
  'notes',
] as const;

export type ParsedFieldKey = (typeof PARSED_FIELD_KEYS)[number];

/** A map of every field key to its extracted string value (or null if absent). */
export type ParsedFields = Record<ParsedFieldKey, string | null>;

export type FieldGroup = 'contact' | 'specs' | 'commercial' | 'meta';

export interface FieldDef {
  key: ParsedFieldKey;
  /** German UI label. */
  label: string;
  group: FieldGroup;
  /** Important fields are flagged red when missing (drives `missingFields`). */
  important: boolean;
  placeholder: string;
  /** Lucide-like icon name (rendered as inline svg in the UI kit). */
  hint?: string;
}

export const FIELD_DEFS: FieldDef[] = [
  { key: 'companyName', label: 'Firma / Kunde', group: 'contact', important: true, placeholder: 'z. B. Mustermann GmbH' },
  { key: 'contactName', label: 'Ansprechpartner', group: 'contact', important: false, placeholder: 'z. B. Herr Schmidt' },
  { key: 'email', label: 'E-Mail', group: 'contact', important: true, placeholder: 'name@firma.de' },
  { key: 'phone', label: 'Telefon', group: 'contact', important: false, placeholder: '+49 …' },
  { key: 'material', label: 'Material', group: 'specs', important: true, placeholder: 'z. B. Edelstahl 1.4301' },
  { key: 'diameter', label: 'Durchmesser', group: 'specs', important: false, placeholder: 'z. B. 42,4 mm' },
  { key: 'wallThickness', label: 'Wandstärke', group: 'specs', important: false, placeholder: 'z. B. 2,6 mm' },
  { key: 'length', label: 'Länge', group: 'specs', important: false, placeholder: 'z. B. 6000 mm' },
  { key: 'quantity', label: 'Menge', group: 'commercial', important: true, placeholder: 'z. B. 120 Stück' },
  { key: 'deliveryDate', label: 'Liefertermin', group: 'commercial', important: true, placeholder: 'z. B. 15.08.2026' },
  { key: 'standard', label: 'Norm / Standard', group: 'specs', important: false, placeholder: 'z. B. EN 10216-5' },
  { key: 'notes', label: 'Bemerkungen', group: 'meta', important: false, placeholder: 'Zusätzliche Hinweise' },
];

export const FIELD_DEF_BY_KEY: Record<ParsedFieldKey, FieldDef> = FIELD_DEFS.reduce(
  (acc, def) => {
    acc[def.key] = def;
    return acc;
  },
  {} as Record<ParsedFieldKey, FieldDef>,
);

export const IMPORTANT_FIELD_KEYS: ParsedFieldKey[] = FIELD_DEFS.filter((f) => f.important).map(
  (f) => f.key,
);

export const FIELD_GROUPS: { key: FieldGroup; label: string }[] = [
  { key: 'contact', label: 'Kontakt' },
  { key: 'specs', label: 'Spezifikation' },
  { key: 'commercial', label: 'Kaufmännisch' },
  { key: 'meta', label: 'Weiteres' },
];

/** Result returned by any parser implementation (rule-based or AI). */
export interface ParseResult {
  fields: ParsedFields;
  /** Important field keys that could not be extracted. */
  missingFields: ParsedFieldKey[];
  /** 0..100 overall confidence of the extraction. */
  confidenceScore: number;
  parserMode: ParserMode;
  /** Per-field confidence (0..100) – optional, used to tint cells. */
  fieldConfidence?: Partial<Record<ParsedFieldKey, number>>;
  originalText: string;
}

/** Empty field map helper. */
export function emptyFields(): ParsedFields {
  return PARSED_FIELD_KEYS.reduce((acc, key) => {
    acc[key] = null;
    return acc;
  }, {} as ParsedFields);
}

/** Compute which important fields are missing from a field map. */
export function computeMissingFields(fields: ParsedFields): ParsedFieldKey[] {
  return IMPORTANT_FIELD_KEYS.filter((key) => {
    const v = fields[key];
    return v === null || v === undefined || String(v).trim() === '';
  });
}
