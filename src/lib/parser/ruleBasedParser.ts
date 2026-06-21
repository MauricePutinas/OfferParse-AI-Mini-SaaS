// ──────────────────────────────────────────────────────────────────────────
// Rule-based parser. Extracts structured offer data from raw German request
// text (e-mails, pasted text, PDF text) using labelled fields, keyword
// dictionaries and measurement patterns. No external services required.
// ──────────────────────────────────────────────────────────────────────────
import {
  computeMissingFields,
  emptyFields,
  IMPORTANT_FIELD_KEYS,
  PARSED_FIELD_KEYS,
  type ParsedFieldKey,
  type ParsedFields,
  type ParseResult,
} from '../types';
import {
  formatGermanNumber,
  parseGermanNumber,
} from './normalizeUnits';
import { looksLikeEmail, looksLikePhone } from './validation';

interface FieldHit {
  value: string;
  confidence: number; // 0..100
}

type Hits = Partial<Record<ParsedFieldKey, FieldHit>>;

function record(hits: Hits, key: ParsedFieldKey, value: string | null, confidence: number) {
  if (!value) return;
  const v = value.trim();
  if (!v) return;
  const existing = hits[key];
  if (!existing || confidence > existing.confidence) {
    hits[key] = { value: v, confidence };
  }
}

// ── Known materials & material numbers ─────────────────────────────────────
const MATERIAL_KEYWORDS = [
  'Edelstahl',
  'Niro',
  'Nirosta',
  'V2A',
  'V4A',
  'Baustahl',
  'Stahlrohr',
  'Stahl',
  'Aluminium',
  'Alu',
  'Kupfer',
  'Messing',
  'Bronze',
  'Titan',
  'Gusseisen',
  'Grauguss',
  'Guss',
  'Verzinkt',
  'Zink',
  'Kunststoff',
  'PVC',
  'PEHD',
  'PE-HD',
  'PE',
  'PP',
  'POM',
  'PTFE',
  'Teflon',
  'Acryl',
  'Plexiglas',
  'PMMA',
];

const MATERIAL_NUMBER_PATTERNS: RegExp[] = [
  /\b1\.\d{4}\b/g, // 1.4301
  /\bS\s?\d{3}(?:[A-Z0-9+]{1,4})?\b/g, // S235JR, S355J2
  /\bC\d{2}(?:E|R)?\b/g, // C45
  /\bSt\s?\d{2}(?:-\d)?\b/gi, // St37, St52-3
  /\bAl(?:Mg|CuMg|MgSi)\d?(?:[A-Za-z0-9.]+)?\b/g, // AlMg3
  /\bX\d{1,2}Cr(?:Ni)?(?:Mo)?\d{0,2}(?:-\d{1,2})*\b/g, // X5CrNi18-10
];

// ── Standards / norms ──────────────────────────────────────────────────────
const STANDARD_PATTERN =
  /\b(?:DIN\s?EN\s?ISO\s?\d{2,5}(?:[-–]\d{1,4})?|DIN\s?EN\s?\d{2,5}(?:[-–]\d{1,4})?|EN\s?\d{2,5}(?:[-–]\d{1,4})?|DIN\s?\d{2,5}(?:[-–]\d{1,4})?|ISO\s?\d{2,5}(?:[-–]\d{1,4})?|ASTM\s?[A-Z]?\d{1,4}[A-Za-z0-9/]*|ASME\s?[A-Z0-9.]+)\b/g;

// ── Note-worthy hints ──────────────────────────────────────────────────────
const NOTE_KEYWORDS = [
  'Toleranz',
  'Oberfläche',
  'geschliffen',
  'gebürstet',
  'gebeizt',
  'blank',
  'verzinkt',
  'Korn',
  'Schliff',
  'Abnahmeprüfzeugnis',
  'Werkszeugnis',
  'Zertifikat',
  '3.1',
  '3.2',
  'eilig',
  'dringend',
  'asap',
  'Zeichnung',
  'Muster',
  'entgratet',
  'Gehrung',
  'geschweißt',
  'gesägt',
  'Zuschnitt',
];

const MONTHS_DE = [
  'januar',
  'februar',
  'märz',
  'maerz',
  'april',
  'mai',
  'juni',
  'juli',
  'august',
  'september',
  'oktober',
  'november',
  'dezember',
];

// ── Extractors ─────────────────────────────────────────────────────────────

function extractEmail(text: string, hits: Hits) {
  const m = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  if (m && looksLikeEmail(m[0])) {
    record(hits, 'email', m[0].toLowerCase(), 96);
  }
}

/** A date like "01.09.2026" must never be mistaken for a phone number. */
function isDateLike(s: string): boolean {
  return /^\+?\d{1,2}[.\/]\d{1,2}[.\/]\d{2,4}\.?$/.test(s.replace(/\s/g, ''));
}

function cleanPhone(raw: string): string {
  return raw
    .replace(/[^\d+/().\-\s]/g, '')
    .replace(/[\s.,;:\-/]+$/g, '')
    .trim();
}

function extractPhone(text: string, hits: Hits) {
  const labelled = text.match(
    /(?:Tel\.?|Telefon|Fon|Mobil|Handy|Mobile|Durchwahl)[:\s]*([+()0-9][\d\s/().\-]{5,})/i,
  );
  if (labelled) {
    const cleaned = cleanPhone(labelled[1]);
    if (looksLikePhone(cleaned) && !isDateLike(cleaned)) {
      record(hits, 'phone', cleaned, 88);
      return;
    }
  }
  // Generic fallback: German numbers. Note dots are NOT allowed in the body so
  // dates (dd.mm.yyyy) can't match here.
  const generic = text.match(/(?:\+49|0049|0)[\s\-]?\d[\d\s/()\-]{5,}\d/);
  if (generic) {
    const cleaned = cleanPhone(generic[0]);
    if (looksLikePhone(cleaned) && !isDateLike(cleaned)) record(hits, 'phone', cleaned, 68);
  }
}

const LEGAL_FORM =
  /(GmbH(?:\s*&\s*Co\.?\s*KG)?|AG|UG(?:\s*\(haftungsbeschränkt\))?|e\.K\.|OHG|GbR|mbH|SE|KG)\b/;

/** Trim a company candidate to end at its legal form and drop leading filler. */
function trimCompany(value: string): string {
  let v = cleanInline(value);
  const m = v.match(LEGAL_FORM);
  if (m && m.index !== undefined) {
    v = v.slice(0, m.index + m[0].length);
    // Drop leading lowercase filler ("firma is übrigens Bauer & Söhne KG").
    const cap = v.match(/[A-ZÄÖÜ].*/);
    if (cap) v = cap[0];
  }
  return v.trim();
}

function extractCompany(text: string, hits: Hits) {
  // 1) Explicit label.
  const labelled = text.match(/(?:Firma|Kunde|Unternehmen|Auftraggeber)[:\s]+([^\n]{2,80})/i);
  if (labelled) {
    record(hits, 'companyName', trimCompany(labelled[1]), 88);
  }

  // 2) Legal form anywhere in the text.
  const legal =
    /([A-ZÄÖÜ][\wÄÖÜäöüß.&\-]*(?:[ ]+[A-ZÄÖÜ0-9][\wÄÖÜäöüß.&\-]*){0,5}[ ]+(?:GmbH(?:[ ]*&[ ]*Co\.?[ ]*KG)?|AG|UG(?:[ ]*\(haftungsbeschränkt\))?|e\.K\.|OHG|GbR|mbH|SE|KG))/;
  const lm = text.match(legal);
  if (lm) {
    record(hits, 'companyName', trimCompany(lm[1]), 84);
  }

  // 3) Derive from email domain as a last resort.
  if (!hits.companyName && hits.email) {
    const domain = hits.email.value.split('@')[1] ?? '';
    const base = domain.split('.')[0];
    const generic = ['gmail', 'gmx', 'web', 'outlook', 'hotmail', 'yahoo', 't-online', 'icloud'];
    if (base && !generic.includes(base.toLowerCase())) {
      const pretty = base
        .replace(/[-_]+/g, ' ')
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      record(hits, 'companyName', pretty, 45);
    }
  }
}

function extractContact(text: string, hits: Hits) {
  const labelled = text.match(
    /(?:Ansprechpartner(?:in)?|Kontakt|z\.\s*Hd\.?|zu Händen|Sachbearbeiter(?:in)?)[:\s]+([A-ZÄÖÜ][^\n,;]{1,40})/i,
  );
  if (labelled) {
    record(hits, 'contactName', cleanInline(labelled[1]), 85);
  }

  const myName = text.match(/(?:mein Name ist|ich bin|hier (?:ist|schreibt))\s+([A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß]+){0,2})/);
  if (myName) {
    record(hits, 'contactName', cleanInline(myName[1]), 80);
  }

  // Signature: name on the line(s) after a closing greeting.
  const sig = text.match(
    /(?:Mit freundlichen Grüßen|Viele Grüße|Beste Grüße|Freundliche Grüße|MfG|VG|Grüße)[,!.]?\s*\n+\s*([A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß.\-]+){0,2})/i,
  );
  if (sig) {
    const name = cleanInline(sig[1]);
    if (!/@|\d|GmbH|AG|KG/i.test(name)) {
      record(hits, 'contactName', name, 72);
    }
  }
}

function extractMaterial(text: string, hits: Hits) {
  // Keyword + material-number detection (prefix match handles compounds like
  // "Edelstahlrohr"). Then drop keywords that are substrings of longer ones.
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const kw of MATERIAL_KEYWORDS) {
    const re = new RegExp(`\\b${kw.toLowerCase()}`);
    if (re.test(lower)) found.push(kw);
  }
  const filtered = found.filter(
    (k) => !found.some((o) => o !== k && o.toLowerCase().includes(k.toLowerCase())),
  );
  const numbers: string[] = [];
  for (const re of MATERIAL_NUMBER_PATTERNS) {
    const matches = text.match(re);
    if (matches) numbers.push(...matches.map((m) => m.replace(/\s+/g, ' ').trim()));
  }
  const combined = dedupe([...numbers, ...filtered]).slice(0, 4);

  // Labelled value – but reject obviously noisy free text (chaotic e-mails).
  const labelled = text.match(/(?:Material|Werkstoff)[:\s]+([^\n]{2,60})/i);
  const labelVal = labelled ? cleanInline(labelled[1]) : null;
  const labelNoisy =
    !!labelVal &&
    (/(glaub|halt|oder so|\bca\.?\b|vielleicht|ungef|denke|\.\.\.)/i.test(labelVal) ||
      labelVal.length > 45);

  if (labelVal && !labelNoisy) {
    record(hits, 'material', labelVal, 90);
    if (numbers.length && !labelVal.includes(numbers[0])) {
      hits.material = { value: `${labelVal} (${numbers[0]})`, confidence: 90 };
    }
  } else if (combined.length) {
    record(hits, 'material', combined.join(', '), numbers.length ? 80 : 72);
  } else if (labelVal) {
    record(hits, 'material', labelVal, 50);
  }
}

function extractDimensions(text: string, hits: Hits) {
  // Combined "A x B [x C] [unit]" tube shorthand.
  const dim = text.match(
    /(?:Ø|⌀|Rohr|Maße?|Abmessung(?:en)?|Dimension)?\s*(\d+(?:[.,]\d+)?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×*]\s*(\d+(?:[.,]\d+)?))?\s*(mm|cm|m)?\b/i,
  );
  if (dim) {
    const a = parseGermanNumber(dim[1]);
    const b = parseGermanNumber(dim[2]);
    const c = dim[3] ? parseGermanNumber(dim[3]) : null;
    const unit = (dim[4] || 'mm').toLowerCase();
    if (a && b && a > 1 && a <= 3000 && b > 0 && b < a) {
      record(hits, 'diameter', `${formatGermanNumber(a)} ${unit === 'm' ? 'mm' : unit}`, 72);
      record(hits, 'wallThickness', `${formatGermanNumber(b)} mm`, 70);
      if (c) record(hits, 'length', `${formatGermanNumber(c)} mm`, 66);
    }
  }

  // Explicit diameter.
  const dia = text.match(
    /(?:Ø|⌀|Au(?:ß|ss)endurchmesser|Durchmesser|AD|\bDA\b)\s*[=:]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?/i,
  );
  if (dia) {
    const n = parseGermanNumber(dia[1]);
    if (n) record(hits, 'diameter', `${formatGermanNumber(n)} ${dia[2]?.toLowerCase() || 'mm'}`, 86);
  }
  const dn = text.match(/\bDN\s?(\d{1,4})\b/);
  if (dn) record(hits, 'diameter', `DN ${dn[1]}`, 80);

  // Wall thickness.
  const wall = text.match(
    /(?:Wandst(?:ä|ae)rke|Wanddicke|Wandung|\bWD\b)\s*[=:]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm)?/i,
  );
  if (wall) {
    const n = parseGermanNumber(wall[1]);
    if (n) record(hits, 'wallThickness', `${formatGermanNumber(n)} ${wall[2]?.toLowerCase() || 'mm'}`, 88);
  }

  // Length.
  const len = text.match(
    /(?:L(?:ä|ae)nge|Stangenl(?:ä|ae)nge|Zuschnitt(?:l(?:ä|ae)nge)?|\bLg\b|\bL\b)\s*[=:]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/i,
  );
  if (len) {
    const n = parseGermanNumber(len[1]);
    if (n) record(hits, 'length', `${formatGermanNumber(n)} ${len[2].toLowerCase()}`, 86);
  } else {
    const lenAlt = text.match(/(\d+(?:[.,]\d+)?)\s*(mm|cm|m)\s*(?:lang|L(?:ä|ae)nge)/i);
    if (lenAlt) {
      const n = parseGermanNumber(lenAlt[1]);
      if (n) record(hits, 'length', `${formatGermanNumber(n)} ${lenAlt[2].toLowerCase()}`, 78);
    }
  }
}

function extractQuantity(text: string, hits: Hits) {
  const labelled = text.match(
    /(?:Menge|Anzahl|St(?:ü|ue)ckzahl|Bedarf|Stk\.?|St(?:ü|ue)ck)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(St(?:ü|ue)ck|Stk\.?|Stangen|Rohre|Profile|Bleche|m²|m2|lfm|m|Meter|kg|t|Paletten)?/i,
  );
  if (labelled) {
    const n = parseGermanNumber(labelled[1]);
    const unit = labelled[2] ? ` ${normUnit(labelled[2])}` : ' Stück';
    if (n) record(hits, 'quantity', `${formatGermanNumber(n)}${unit}`, 86);
  }
  if (!hits.quantity) {
    const m = text.match(
      /(\d+(?:[.,]\d+)?)\s*(St(?:ü|ue)ck|Stk\.?|Stangen|Rohre|Profile|Bleche|lfm|Meter)\b/i,
    );
    if (m) {
      const n = parseGermanNumber(m[1]);
      if (n) record(hits, 'quantity', `${formatGermanNumber(n)} ${normUnit(m[2])}`, 78);
    }
  }
}

function extractDeliveryDate(text: string, hits: Hits) {
  // Labelled value first (most reliable intent).
  const labelled = text.match(
    /(?:Liefertermin|Lieferdatum|Lieferung(?:\s*bis)?|Liefern\s*bis|ben(?:ö|oe)tigt(?:\s*bis)?|gebraucht\s*bis|Wunschtermin|Termin|bis\s*sp(?:ä|ae)testens)\s*[:=]?\s*([^\n.;]{2,40})/i,
  );
  if (labelled) {
    const val = cleanInline(labelled[1]);
    const inner = extractDateFromPhrase(val);
    if (inner) record(hits, 'deliveryDate', inner, 86);
    else if (val.length >= 3) record(hits, 'deliveryDate', val, 70);
  }

  if (!hits.deliveryDate) {
    const direct = extractDateFromPhrase(text);
    if (direct) record(hits, 'deliveryDate', direct, 72);
  }
}

function extractDateFromPhrase(text: string): string | null {
  const date = text.match(/\b(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{2,4})\b/);
  if (date) {
    const [, d, m, y] = date;
    const year = y.length === 2 ? `20${y}` : y;
    return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${year}`;
  }
  const kw = text.match(/\bKW\s?(\d{1,2})(?:[\/ ](\d{2,4}))?/i);
  if (kw) return `KW ${kw[1]}${kw[2] ? `/${kw[2]}` : ''}`;
  const monthRe = new RegExp(
    `\\b(Anfang|Mitte|Ende)?\\s?(${MONTHS_DE.join('|')})\\s?(\\d{4})?\\b`,
    'i',
  );
  const month = text.match(monthRe);
  if (month) {
    return [month[1], month[2], month[3]].filter(Boolean).join(' ');
  }
  const rel = text.match(/\b(sofort|asap|umgehend|n(?:ä|ae)chste Woche|kommende Woche|dieser Woche)\b/i);
  if (rel) return rel[1];
  return null;
}

function extractStandards(text: string, hits: Hits) {
  const matches = text.match(STANDARD_PATTERN);
  if (matches) {
    const cleaned = dedupe(matches.map((m) => m.replace(/\s+/g, ' ').trim())).slice(0, 4);
    if (cleaned.length) record(hits, 'standard', cleaned.join(', '), 90);
  }
}

function extractNotes(text: string, hits: Hits) {
  const labelled = text.match(/(?:Bemerkung(?:en)?|Hinweis(?:e)?|Anmerkung(?:en)?|Sonstiges|Info)\s*[:=]\s*([^\n]{2,160})/i);
  if (labelled) {
    record(hits, 'notes', cleanInline(labelled[1]), 80);
  }
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const kw of NOTE_KEYWORDS) {
    if (lower.includes(kw.toLowerCase())) found.push(kw);
  }
  if (found.length) {
    const note = dedupe(found).slice(0, 6).join(', ');
    if (!hits.notes) record(hits, 'notes', note, 55);
    else if (!hits.notes.value.toLowerCase().includes(found[0].toLowerCase())) {
      hits.notes = { value: `${hits.notes.value}; ${note}`, confidence: hits.notes.confidence };
    }
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function cleanInline(s: string): string {
  return s.replace(/\s+/g, ' ').replace(/[•\-–,;:\s]+$/g, '').trim();
}

function normUnit(u: string): string {
  const map: Record<string, string> = {
    stk: 'Stück',
    'stk.': 'Stück',
    stück: 'Stück',
    stueck: 'Stück',
    m: 'm',
    meter: 'm',
    lfm: 'lfm',
    kg: 'kg',
    t: 't',
  };
  return map[u.toLowerCase()] ?? u;
}

function dedupe(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

// Weight of each field for confidence scoring.
const FIELD_WEIGHT: Record<ParsedFieldKey, number> = PARSED_FIELD_KEYS.reduce(
  (acc, key) => {
    acc[key] = IMPORTANT_FIELD_KEYS.includes(key) ? 2 : 1;
    return acc;
  },
  {} as Record<ParsedFieldKey, number>,
);

function scoreConfidence(hits: Hits): number {
  let achieved = 0;
  let total = 0;
  for (const key of PARSED_FIELD_KEYS) {
    const w = FIELD_WEIGHT[key];
    total += w;
    const hit = hits[key];
    if (hit) achieved += w * (hit.confidence / 100);
  }
  if (total === 0) return 0;
  return Math.max(0, Math.min(100, Math.round((achieved / total) * 100)));
}

/**
 * Run the rule-based parser over a raw text input.
 */
export function ruleBasedParse(rawText: string): ParseResult {
  const text = rawText ?? '';
  const hits: Hits = {};

  extractEmail(text, hits);
  extractPhone(text, hits);
  extractCompany(text, hits);
  extractContact(text, hits);
  extractMaterial(text, hits);
  extractDimensions(text, hits);
  extractQuantity(text, hits);
  extractDeliveryDate(text, hits);
  extractStandards(text, hits);
  extractNotes(text, hits);

  const fields: ParsedFields = emptyFields();
  const fieldConfidence: Partial<Record<ParsedFieldKey, number>> = {};
  for (const key of PARSED_FIELD_KEYS) {
    const hit = hits[key];
    if (hit) {
      fields[key] = hit.value;
      fieldConfidence[key] = hit.confidence;
    }
  }

  return {
    fields,
    missingFields: computeMissingFields(fields),
    confidenceScore: scoreConfidence(hits),
    parserMode: 'RULE',
    fieldConfidence,
    originalText: text,
  };
}
