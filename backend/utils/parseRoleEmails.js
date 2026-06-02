/**
 * Parse VP_EMAILS / GS_EMAILS / SENATOR_EMAILS from .env.
 * Supports comma-, newline-, or semicolon-separated lists (with optional quotes).
 */
export function parseRoleEmails(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[\n,;]+/)
    .map((part) => part.trim().replace(/^["']|["']$/g, '').toLowerCase())
    .filter(Boolean);
}
