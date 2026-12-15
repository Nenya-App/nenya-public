// Writes Stretch's fallacy cards as card files (the learning-card Markdown shape, status draft-v1) from one private JSON of drafted text, so the owner can read, edit and
// approve them one by one like the other learning cards. Nothing here goes in the repository: the JSON and the cards stay in the owner's private folder.
//   node scripts/build-stretch-card-drafts.mts "<private stretch content JSON>" "<private learning-cards folder>"
// The JSON maps each fallacy id (src/lib/fallacyDescriptions.ts) to { key, body, tryIt, more? }. Each card is written to <folder>/fallacies/<card id>-<slug>.md and checked
// against the card rules; a card that breaks a rule is still written (so it can be fixed) and listed. A card file already marked approved, or on hold, is never overwritten.
// Afterwards run scripts/build-draft-cards.mts on the same folder to make _drafts.json for a dev site.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { parseCard } from '../src/lib/learningCards.ts';
import { cardIdForFallacy, fallacyCardMarkdown, type FallacyCardDraft } from '../src/lib/stretchCards.ts';

const [contentPath, folder] = process.argv.slice(2);
if (!contentPath || !folder) { console.error('usage: build-stretch-card-drafts.mts <content.json> <learning-cards folder>'); process.exit(1); }
const content = JSON.parse(readFileSync(contentPath, 'utf8')) as Record<string, FallacyCardDraft>;
const dir = join(folder, 'fallacies');
mkdirSync(dir, { recursive: true });
const existing = readdirSync(dir);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
let written = 0;
const missing: string[] = [];
const problems: string[] = [];
const kept: string[] = [];
for (const f of FALLACIES) {
  const d = content[f.id];
  if (!d) { missing.push(f.id); continue; }
  const id = cardIdForFallacy(f.id)!;
  const old = existing.find((x) => x.startsWith(`${id}-`));
  if (old) {
    const r = parseCard(readFileSync(join(dir, old), 'utf8'));
    if (r && (r.status === 'approved' || /hold/i.test(r.status) || r.status !== 'draft-v1')) { kept.push(`${old} (${r.status})`); continue; }
  }
  const md = fallacyCardMarkdown(f, d);
  const r = parseCard(md);
  if (!r) { problems.push(`${id}: not in the card shape`); continue; }
  if (r.problems.length) problems.push(`${id} ${f.name}: ${r.problems.join('; ')}`);
  writeFileSync(join(dir, old ?? `${id}-${slug(f.name)}.md`), md);
  written++;
}
const unknown = Object.keys(content).filter((k) => !FALLACIES.some((f) => f.id === k));
console.log(`${written} card file(s) written to ${dir}.`);
if (kept.length) console.log(`kept as they are (already edited or approved): ${kept.join(', ')}`);
if (missing.length) console.log(`no draft yet for ${missing.length}: ${missing.join(', ')}`);
if (unknown.length) console.log(`in the JSON but not a fallacy id: ${unknown.join(', ')}`);
for (const p of problems) console.log('breaks a card rule:', p);
if (!existsSync(join(folder, 'fallacies'))) process.exit(1);
