// ──────────────────────────────────────────────────────────────────────────
// AI parser adapter (LLM interface – PREPARED, not active by default).
//
// The rule-based parser is always used as a baseline. When AI_PARSER_ENABLED
// is "true" and a provider key is configured, this adapter would call an LLM to
// improve extraction quality. Until then `aiParse` returns null and the caller
// falls back to the rule-based result – so the app works with zero external
// services and no API keys in the codebase.
// ──────────────────────────────────────────────────────────────────────────
import {
  PARSED_FIELD_KEYS,
  type ParsedFieldKey,
  type ParsedFields,
  type ParseResult,
} from '../types';
import { FIELD_DEFS } from '../types';

export function isAiParserEnabled(): boolean {
  return process.env.AI_PARSER_ENABLED === 'true' && Boolean(process.env.AI_PARSER_API_KEY);
}

/**
 * The instruction we would send to the LLM. Exposed for testing / transparency.
 * Returns a strict JSON object using exactly the canonical field keys.
 */
export function buildExtractionPrompt(text: string): { system: string; user: string } {
  const fieldList = FIELD_DEFS.map((f) => `- ${f.key} (${f.label})`).join('\n');
  const system = [
    'Du bist ein Extraktions-Assistent für Angebotsanfragen in einem B2B-Betrieb.',
    'Extrahiere strukturierte Daten aus der Anfrage und antworte ausschließlich als',
    'gültiges JSON-Objekt. Verwende exakt diese Schlüssel (Werte: string oder null):',
    fieldList,
    'Zusätzlich: "confidenceScore" (0-100, ganzzahlig).',
    'Erfinde keine Werte. Fehlt eine Angabe, setze null.',
  ].join('\n');
  const user = `Anfrage:\n"""\n${text}\n"""`;
  return { system, user };
}

/** Shape we expect the LLM to return (after JSON parsing). */
export interface AiExtraction {
  fields: Partial<Record<ParsedFieldKey, string | null>>;
  confidenceScore?: number;
}

/**
 * Call the configured LLM provider. Returns a ParseResult or null to signal
 * "not available – use the rule-based fallback".
 *
 * To activate: set AI_PARSER_ENABLED=true and AI_PARSER_API_KEY, then implement
 * the fetch call to your provider below (Anthropic / OpenAI compatible).
 */
export async function aiParse(text: string): Promise<ParseResult | null> {
  if (!isAiParserEnabled()) return null;

  try {
    // ── Extension point ────────────────────────────────────────────────────
    // const { system, user } = buildExtractionPrompt(text);
    // const provider = process.env.AI_PARSER_PROVIDER ?? 'anthropic';
    // const res = await fetch(...provider endpoint..., {
    //   method: 'POST',
    //   headers: { 'x-api-key': process.env.AI_PARSER_API_KEY!, ... },
    //   body: JSON.stringify({ model: process.env.AI_PARSER_MODEL, system, ... }),
    // });
    // const json = await res.json();
    // const extraction = JSON.parse(<assistant text>) as AiExtraction;
    // return normaliseAiExtraction(text, extraction);
    //
    // Until implemented we return null so the caller uses the rule-based result.
    return null;
  } catch {
    return null;
  }
}

/** Convert a raw AI extraction into a normalised ParseResult. */
export function normaliseAiExtraction(text: string, extraction: AiExtraction): ParseResult {
  const fields = {} as ParsedFields;
  for (const key of PARSED_FIELD_KEYS) {
    const v = extraction.fields?.[key];
    fields[key] = typeof v === 'string' && v.trim() ? v.trim() : null;
  }
  const missingFields = PARSED_FIELD_KEYS.filter((k) => fields[k] === null) as ParsedFieldKey[];
  return {
    fields,
    missingFields,
    confidenceScore: clamp(extraction.confidenceScore ?? 0),
    parserMode: 'AI',
    originalText: text,
  };
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}
