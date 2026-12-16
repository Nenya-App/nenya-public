// Makes one reviewer code (docs/coach-review-panel-scope.md). Run: node scripts/make-reviewer-code.mjs <label>
// Prints the code once, to give to the reviewer, and the entry to add to COACH_REVIEWER_CODES. Nothing is saved.
import { createHash, randomBytes } from 'node:crypto';

const label = process.argv[2] ?? '';
if (!/^[a-z0-9-]{1,30}$/i.test(label)) { console.error('usage: node scripts/make-reviewer-code.mjs <label>   (letters, digits and hyphens)'); process.exit(2); }
const code = randomBytes(18).toString('base64url');
console.log(`Code for the reviewer: ${code}`);
console.log(`COACH_REVIEWER_CODES entry: ${label}:${createHash('sha256').update(code).digest('hex')}`);
