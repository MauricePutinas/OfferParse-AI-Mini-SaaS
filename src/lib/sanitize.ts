// ──────────────────────────────────────────────────────────────────────────
// Input sanitization & limits. All user supplied text passes through here
// before it is parsed or stored.
// ──────────────────────────────────────────────────────────────────────────

/** Maximum accepted size of a single raw input (characters). */
export const MAX_INPUT_CHARS = 50_000;

/** Maximum accepted upload size in bytes (~2 MB). Mirror of next.config limit. */
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

// Control chars to strip: 0x00–0x08, 0x0B, 0x0C, 0x0E–0x1F, 0x7F. Keep \t(09) \n(0A).
const CONTROL_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/**
 * Strip control characters, normalise whitespace/line-endings and clamp length.
 * Does NOT alter meaningful content – only removes things that could break
 * storage or rendering (null bytes, exotic control chars).
 */
export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') return '';
  let text = input;

  // Normalise line endings.
  text = text.replace(/\r\n?/g, '\n');

  // Remove null bytes and non-printable control chars (keep \n and \t).
  text = text.replace(CONTROL_CHARS, '');

  // Collapse 3+ blank lines down to 2.
  text = text.replace(/\n{3,}/g, '\n\n');

  // Trim trailing spaces on each line.
  text = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n');

  text = text.trim();

  if (text.length > MAX_INPUT_CHARS) {
    text = text.slice(0, MAX_INPUT_CHARS);
  }

  return text;
}

/** Sanitise a short single-line value (used for edited fields). */
export function sanitizeField(input: unknown, maxLen = 2000): string | null {
  if (typeof input !== 'string') return null;
  let v = input.replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim();
  if (v.length === 0) return null;
  if (v.length > maxLen) v = v.slice(0, maxLen);
  return v;
}

/** Escape a value for safe HTML rendering (defense in depth). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
