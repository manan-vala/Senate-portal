import { parseRoleEmails } from './parseRoleEmails.js';

// Utility to validate role email lists provided via environment variables.
// Ensures no email appears in more than one role list. Exits process on error.
export default function validateRoleEmails() {
  const vp = new Set(parseRoleEmails(process.env.VP_EMAILS));
  const gs = new Set(parseRoleEmails(process.env.GS_EMAILS));
  const senator = new Set(parseRoleEmails(process.env.SENATOR_EMAILS));

  const overlaps = new Map();

  const addOverlap = (email, lists) => {
    if (!overlaps.has(email)) overlaps.set(email, new Set());
    lists.forEach(l => overlaps.get(email).add(l));
  };

  vp.forEach(e => { if (gs.has(e)) addOverlap(e, ['vp', 'gs']); if (senator.has(e)) addOverlap(e, ['vp', 'senator']); });
  gs.forEach(e => { if (senator.has(e)) addOverlap(e, ['gs', 'senator']); });

  if (overlaps.size > 0) {
    const details = [];
    for (const [email, set] of overlaps.entries()) {
      details.push(`${email} => ${[...set].join(', ')}`);
    }

    console.error('\n[CONFIG ERROR] Role email lists overlap. A user cannot be VP or GS or Senator at the same time.');
    console.error('[CONFIG ERROR] The following email(s) appear in multiple role lists:');
    details.forEach(d => console.error(` - ${d}`));
    console.error('\nPlease ensure each email appears in at most one of VP_EMAILS, GS_EMAILS, SENATOR_EMAILS.');
    process.exit(1);
  }
}
