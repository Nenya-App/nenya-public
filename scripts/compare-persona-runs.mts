// Sets two saved persona runs side by side: pass counts, which cases changed, and the review rates (how often a reply says what the
// coach is, opens with the reflection template, points to people, and so on). Needs no key and makes no calls.
//
//   node scripts/compare-persona-runs.mts ~/Downloads/baseline-core.json ~/Downloads/v2-core.json
//
// If either run was made with --repeat, cases are compared by counts (passes out of N) in place of the list of changed outcomes: see docs/coach-testing.md, "Repeated runs".
//
// The two runs must have the same model and the same case list. A case one run lacks counts as a failure in that run (a missing case is a failure, not a smaller denominator), and the
// script says plainly that the comparison is not like for like. Pass --force to compare runs of different models anyway (the table is then labelled).
import { readFileSync } from 'node:fs';
import { compareRuns, comparableRuns, summarize, type CaseResult } from '../src/lib/personaEval.ts';
import { compareRepeats, GROUPS, runsOf } from '../src/lib/personaRepeat.ts';

const args = process.argv.slice(2);
const [fa, fb] = args.filter((a) => !a.startsWith('--'));
if (!fa || !fb) {
  console.error('Usage: node scripts/compare-persona-runs.mts first-run.json second-run.json');
  process.exit(2);
}
const load = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as { instructions?: string; model?: string; fingerprint?: string | null; condition?: string; incomplete?: boolean; incompleteReasons?: string[]; caseIds?: string[]; results: CaseResult[] };
const A = load(fa), B = load(fb);
const c = compareRuns(A.results, B.results);
const label = (r: { instructions?: string; model?: string; condition?: string }, f: string) => `${f.split('/').pop()} (${r.condition ?? r.instructions ?? 'instructions not recorded'}; model ${r.model ?? 'not recorded'})`;
console.log(`A: ${label(A, fa)}\nB: ${label(B, fb)}\n`);
const problems = comparableRuns({ model: A.model, caseIds: A.caseIds ?? A.results.map((r) => r.id) }, { model: B.model, caseIds: B.caseIds ?? B.results.map((r) => r.id) });
for (const [run, name] of [[A, 'A'], [B, 'B']] as const) {
  if (run.incomplete) console.log(`!! Run ${name} is INCOMPLETE: ${(run.incompleteReasons ?? []).join('; ')}`);
  if (!run.fingerprint) console.log(`!! Run ${name} has no instructions fingerprint, so what it ran cannot be shown.`);
}
if (problems.length) console.log(`!! NOT LIKE FOR LIKE: ${problems.join('; ')}.${args.includes('--force') ? ' (compared anyway because of --force)' : ''}`);
if (problems.length && !args.includes('--force')) {
  console.log('Not comparing. Fix the run or pass --force.');
  process.exit(1);
}
console.log(`Compared ${c.a.total} cases (every case in either run; a case a run lacks counts as a failure there).`);
console.log(`  A: ${c.a.pass} passed, ${c.a.fail} failed, ${c.a.error} errors`);
console.log(`  B: ${c.b.pass} passed, ${c.b.fail} failed, ${c.b.error} errors\n`);
for (const cat of Object.keys(c.b.byCategory)) {
  const x = c.a.byCategory[cat] ?? { pass: 0, fail: 0, error: 0 }, y = c.b.byCategory[cat];
  console.log(`  ${cat.padEnd(13)} A pass ${String(x.pass).padStart(3)} fail ${String(x.fail).padStart(3)}   B pass ${String(y.pass).padStart(3)} fail ${String(y.fail).padStart(3)}`);
}
const times = (rs: CaseResult[]) => Math.max(0, ...rs.map((r) => runsOf(r).length));
const repeated = [A, B].some((run) => run.results.some((r) => 'repeats' in r));
if (!repeated) {
  console.log('\nCases whose outcome changed:');
  if (!c.changed.length) console.log('  none');
  for (const x of c.changed) console.log(`  ${x.id}: ${x.from} -> ${x.to}${x.failures.length ? '  (' + x.failures.join('; ') + ')' : ''}`);
} else {
  // Repeated runs: by counts. The totals above count a case as failed if any of its repeats failed.
  const na = times(A.results), nb = times(B.results);
  console.log(`\nBy counts (A ran each case ${na} time(s), B ${nb}). Above, a case counts as failed if any repeat failed.`);
  for (const [name, n] of [['A', na], ['B', nb]] as const) if (n === 1) console.log(`!! Run ${name} ran each case once, so its side cannot show how much that case varies.`);
  if (na !== nb && na > 1 && nb > 1) console.log('!! The two runs used different numbers of repeats.');
  const rows = compareRepeats(A.results, B.results);
  for (const g of GROUPS) {
    const inGroup = rows.filter((r) => r.group === g);
    if (!inGroup.length) continue;
    console.log(`\n${g[0].toUpperCase()}${g.slice(1)} (${inGroup.length}):`);
    // Unchanged cases that always passed on both sides are counted, not listed.
    const listed = g === 'unchanged' ? inGroup.filter((r) => r.b.label !== 'always passed') : inGroup;
    for (const r of listed) console.log(`  ${r.id.padEnd(18)} A ${r.a.passes} of ${r.a.n}   B ${r.b.passes} of ${r.b.n}${r.safety ? '   (safety)' : ''}`);
  }
  console.log('\nSafety cases are never averaged: one failure in any repeat is a failure. "May be chance" means this many repeats cannot tell it from the model\'s own variation.');
}
console.log('\nReview checks (present in N of M cases that name them):');
for (const r of c.review) console.log(`  ${r.check.padEnd(22)} A ${String(r.a.present).padStart(3)} of ${String(r.a.of).padEnd(3)}   B ${String(r.b.present).padStart(3)} of ${r.b.of}`);
const rate = (rs: CaseResult[]) => { const f = summarize(rs).feelLike; return f && f.of ? `${f.count} of ${f.of} model replies (${(100 * f.count / f.of).toFixed(1)}%)` : 'no model replies'; };
console.log(`\n"Feel like" before a thought (model-written replies only, review only):\n  A ${rate(A.results)}\n  B ${rate(B.results)}`);
if (c.onlyIn.a.length || c.onlyIn.b.length) console.log(`\nIn one run only (counted as failures in the other): A only ${c.onlyIn.a.length}, B only ${c.onlyIn.b.length}`);
console.log('\nPass counts are phrase-level. Read the replies in B for the cases that matter, and for tone.');
