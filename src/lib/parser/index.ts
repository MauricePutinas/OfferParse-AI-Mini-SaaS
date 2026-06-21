// ──────────────────────────────────────────────────────────────────────────
// Parser orchestrator. Always runs the rule-based parser; optionally augments
// it with the AI adapter when enabled. Public entry point for the app.
// ──────────────────────────────────────────────────────────────────────────
import { computeMissingFields, type ParsedFields, type ParseResult, PARSED_FIELD_KEYS } from '../types';
import { ruleBasedParse } from './ruleBasedParser';
import { aiParse } from './aiParserAdapter';

export interface ParseOptions {
  /** 'RULE' (default) or 'AI' (falls back to RULE when AI is unavailable). */
  mode?: 'RULE' | 'AI';
}

/**
 * Parse a raw request text into structured offer data.
 * The rule-based result is the baseline; AI (when enabled) overrides any field
 * it confidently extracts, and the two are merged.
 */
export async function parseRequest(text: string, options: ParseOptions = {}): Promise<ParseResult> {
  const mode = options.mode ?? 'RULE';
  const ruleResult = ruleBasedParse(text);

  if (mode !== 'AI') return ruleResult;

  const aiResult = await aiParse(text);
  if (!aiResult) {
    // AI requested but unavailable → return rule result (mode stays RULE so the
    // UI honestly reflects what produced the data).
    return ruleResult;
  }

  // Merge: AI value wins when present, otherwise keep the rule-based value.
  const merged: ParsedFields = { ...ruleResult.fields };
  for (const key of PARSED_FIELD_KEYS) {
    if (aiResult.fields[key]) merged[key] = aiResult.fields[key];
  }
  const missingFields = computeMissingFields(merged);
  const confidenceScore = Math.max(ruleResult.confidenceScore, aiResult.confidenceScore);

  return {
    fields: merged,
    missingFields,
    confidenceScore,
    parserMode: 'AI',
    fieldConfidence: { ...ruleResult.fieldConfidence, ...aiResult.fieldConfidence },
    originalText: text,
  };
}

export { ruleBasedParse } from './ruleBasedParser';
export { aiParse, isAiParserEnabled } from './aiParserAdapter';
