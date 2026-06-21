// ──────────────────────────────────────────────────────────────────────────
// Unit & number normalisation helpers used by the parser.
// Handles German decimal commas, thousands separators and length units.
// ──────────────────────────────────────────────────────────────────────────

/** "1.234,5" → 1234.5 ; "42,4" → 42.4 ; "6000" → 6000 */
export function parseGermanNumber(raw: string): number | null {
  if (!raw) return null;
  let s = raw.trim();
  // Remove spaces used as thousands separators.
  s = s.replace(/\s/g, '');
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    // Assume "." thousands, "," decimal (German): 1.234,5
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    // Only comma → decimal separator.
    s = s.replace(',', '.');
  }
  // Only dot or none: leave as is (treat dot as decimal).
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** 42.4 → "42,4" (trims trailing zeros). */
export function formatGermanNumber(n: number): string {
  if (!Number.isFinite(n)) return '';
  const rounded = Math.round(n * 1000) / 1000;
  return rounded
    .toString()
    .replace('.', ',');
}

export type LengthUnit = 'mm' | 'cm' | 'm';

const UNIT_TO_MM: Record<LengthUnit, number> = { mm: 1, cm: 10, m: 1000 };

export function toMm(value: number, unit: LengthUnit): number {
  return value * UNIT_TO_MM[unit];
}

/** Normalise a raw unit token to a canonical LengthUnit (default mm). */
export function canonicalUnit(raw: string | undefined | null): LengthUnit {
  if (!raw) return 'mm';
  const u = raw.toLowerCase().trim();
  if (u === 'm' || u === 'meter' || u === 'metern') return 'm';
  if (u === 'cm' || u === 'zentimeter') return 'cm';
  return 'mm';
}

/**
 * Format a measurement consistently, e.g. (42.4, "mm") → "42,4 mm".
 * Keeps the original unit so "6 m" stays "6 m" rather than "6000 mm".
 */
export function formatMeasurement(value: number, unit: LengthUnit): string {
  return `${formatGermanNumber(value)} ${unit}`;
}

/** Convenience: produce "Ø 42,4 mm" style strings. */
export function formatDiameter(value: number, unit: LengthUnit = 'mm'): string {
  return `${formatGermanNumber(value)} ${unit}`;
}

/**
 * Try to parse a "AxBxC" or "A x B" dimension token, returning the numeric
 * parts. Used to split things like "42,4 x 2,6" (Ø x Wandstärke).
 */
export function splitDimensions(raw: string): number[] {
  return raw
    .split(/\s*[x×*]\s*/i)
    .map((part) => parseGermanNumber(part))
    .filter((n): n is number => n !== null);
}
