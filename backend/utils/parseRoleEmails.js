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

/** All emails allowed to sign in (union of VP, GS, and Senator lists). */
export function getAuthorizedLoginEmails() {
  const seen = new Set();
  const emails = [];

  for (const raw of [process.env.VP_EMAILS, process.env.GS_EMAILS, process.env.SENATOR_EMAILS]) {
    for (const email of parseRoleEmails(raw)) {
      if (!seen.has(email)) {
        seen.add(email);
        emails.push(email);
      }
    }
  }

  return emails;
}

export function isAuthorizedLoginEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  return getAuthorizedLoginEmails().includes(normalized);
}

/** Resolve portal role from .env email lists. Returns null if not authorized. */
export function resolveRoleForEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const vpEmails = parseRoleEmails(process.env.VP_EMAILS);
  const gsEmails = parseRoleEmails(process.env.GS_EMAILS);
  const senatorEmails = parseRoleEmails(process.env.SENATOR_EMAILS);

  if (vpEmails.includes(normalized)) return 'vp';
  if (gsEmails.includes(normalized)) return 'gs';
  if (senatorEmails.includes(normalized)) return 'senator';
  return null;
}
