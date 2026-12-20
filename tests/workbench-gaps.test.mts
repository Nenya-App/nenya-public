// Parts of docs/phrase-workbench-scope.md that the first build left out: "Not sure" and "Leave unmarked", the marks shown as words, "Always show all eight" kept on
// this device only, the list's own place for a word offered as a question after the person marks it, and "Closer to something else?". State machine only, no browser.
const store: Record<string, string> = {};
(globalThis as any).localStorage = { get length() { return Object.keys(store).length; }, key: (i: number) => Object.keys(store)[i] ?? null, getItem: (k: string) => (k in store ? store[k] : null), setItem: (k: string, v: string) => { store[k] = String(v); }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).window = { addEventListener() {}, removeEventListener() {} };
import { initialView, reduce, listedPlace, marksShown, type Action, type ViewState } from '../src/lib/workbenchView.ts';
import { tokensOf } from '../src/lib/phraseWorkbench.ts';
import { PHRASES_EIGHT_KEY, keepEight, loadEight } from '../src/lib/workbenchMemory.ts';
import { WB } from '../src/lib/workbenchCopy.ts';
import { ok } from './helpers.mts';

const run = (s: ViewState, ...as: Action[]) => as.reduce(reduce, s);
const id = (s: ViewState, w: string) => tokensOf(s.wb).find((t) => t.text === w)!.id;
const VERDICT = /\b(wrong|incorrect|mistake|error|bad|good|correct|score|result|should|fix)\b/i;
let s = run(initialView(), { t: 'draft', text: 'I need respect and I feel tired.' }, { t: 'make' });

// Not sure, Leave unmarked
const picked = run(s, { t: 'select', id: id(s, 'tired') });
const ns = run(picked, { t: 'not-sure' });
ok('"Not sure" puts nothing on the word, lets go of the selection and says that is fine', ns.sel === null && ns.wb.marks.length === 0 && /not sure/i.test(ns.announce) && !VERDICT.test(ns.announce));
const lv = run(picked, { t: 'leave' });
ok('"Leave unmarked" puts nothing on the word, lets go of the selection and says so', lv.sel === null && lv.wb.marks.length === 0 && /unmarked/i.test(lv.announce) && !VERDICT.test(lv.announce));
ok('with nothing selected both do nothing', run(s, { t: 'not-sure' }) === s && run(s, { t: 'leave' }) === s);

// Marks shown as words
ok('the words view starts off and toggles, with an announcement', s.asWords === false && run(s, { t: 'as-words' }).asWords === true && run(s, { t: 'as-words' }, { t: 'as-words' }).asWords === false && /words/i.test(run(s, { t: 'as-words' }).announce));

// Always show all eight
ok('four marks first; "More marks" or "Always show all eight" shows eight', marksShown(s) === 4 && marksShown(run(s, { t: 'more' })) === 8 && marksShown(run(s, { t: 'all-eight', on: true })) === 8 && marksShown(run(s, { t: 'all-eight', on: true }, { t: 'all-eight', on: false })) === 4);
ok('nothing is written about it until the person turns it on', Object.keys(store).length === 0 && loadEight() === false);
keepEight(true);
ok('turning it on keeps one key, "1", and nothing else (no time, no count)', Object.keys(store).join() === PHRASES_EIGHT_KEY && store[PHRASES_EIGHT_KEY] === '1' && loadEight() === true);
keepEight(false);
ok('turning it off removes the key', Object.keys(store).length === 0 && loadEight() === false);
keepEight(true);
const dm = await import('../src/lib/deviceMemory.ts');
dm.wipeDevice({ keepOwner: true });
ok('"Forget me" and Emergency Exit remove it with every other nenya key', loadEight() === false);

// The list's own place for a word, offered only after the person marks it, as a question
ok('a listed need word has a place: "respect" sits in Connection', listedPlace('need', 'Respect')?.group === 'Connection' && listedPlace('need', 'respect')?.word === 'respect');
ok('a word that is not listed has no place, and the first word is never guessed from a phrase', listedPlace('need', 'zzz') === null && listedPlace('need', '') === null);
ok('a listed feeling word has a place too', listedPlace('feeling', 'tired') !== null);
const marked = run(s, { t: 'select', id: id(s, 'respect') }, { t: 'mark', kind: 'need' });
const mid = marked.wb.marks[0].id;
ok('marking a listed word as a need opens "say more" with no choice made for them', marked.detailFor === mid && marked.wb.marks[0].detail === undefined && marked.fit[mid] === undefined);
const yes = run(marked, { t: 'fit', id: mid, answer: 'yes' });
ok('"Yes" takes the list\'s place as their choice and says so', yes.wb.marks[0].detail?.category === 'Connection' && yes.wb.marks[0].detail?.word === 'respect' && yes.fit[mid] === 'yes' && /Connection/.test(yes.announce));
const nq = run(marked, { t: 'fit', id: mid, answer: 'not-quite' });
ok('"Not quite" changes nothing on the mark and opens the other groups', nq.wb.marks[0].detail === undefined && nq.fit[mid] === 'not-quite' && nq.elsewhere === true);
const lt = run(marked, { t: 'fit', id: mid, answer: 'leave' });
ok('"Leave it" changes nothing and closes the question', lt.wb.marks[0].detail === undefined && lt.fit[mid] === 'leave');
ok('an answer for a mark that does not exist, or a word with no place, changes nothing', run(marked, { t: 'fit', id: 999, answer: 'yes' }) === marked);
const own = run(s, { t: 'select', id: id(s, 'tired') }, { t: 'mark', kind: 'need' });
ok('a word the list does not hold as a need is not offered a place', listedPlace('need', 'tired') === null && run(own, { t: 'fit', id: own.wb.marks[0].id, answer: 'yes' }) === own);

// Closer to something else
const cat = run(marked, { t: 'detail-pick', id: mid, level: 'category', name: 'Honesty' });
ok('"Closer to something else?" is off until pressed and toggles', cat.elsewhere === false && run(cat, { t: 'else' }).elsewhere === true && run(cat, { t: 'else' }, { t: 'else' }).elsewhere === false);
ok('marking something new closes it again', run(cat, { t: 'else' }, { t: 'select', id: id(s, 'tired') }, { t: 'mark', kind: 'feeling' }).elsewhere === false);

ok('the new question and buttons carry no verdict word', ![WB.fitQuestion('respect', 'Connection'), WB.fitYes, WB.fitNotQuite, WB.fitLeave, WB.elsewhere].some((t) => VERDICT.test(t)));
