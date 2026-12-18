// The Gemma 4 against Clef comparison for pattern noticing (docs/coach-stretch-noticing-shortlist.md): what each is sent, how its answer is read, and the counts against the bar.
import { ok } from './helpers.mts';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { NOTICE_SHORTLIST } from '../src/lib/noticeShortlist.ts';
import { NOTICE_MODELS, noticeRows, noticePick, noticeReport, noticeRequest } from '../scripts/notice-check.mjs';

ok('twenty patterns, all on the list of 130, none twice', NOTICE_SHORTLIST.length === 20 && new Set(NOTICE_SHORTLIST).size === 20 && NOTICE_SHORTLIST.every((id) => FALLACIES.some((f) => f.id === id)));
const rows = noticeRows({ _note: 'x', nirvana: ['a', 'b'], _negatives: ['c'] });
ok('messages are read with what each should show', rows.length === 3 && rows[0].want === 'fallacy-nirvana' && rows[0].id === 'nirvana-1' && rows[2].want === null && rows[2].id === 'none-1');
const gemma = NOTICE_MODELS.find((m) => m.name === 'gemma4')!, clef = NOTICE_MODELS.find((m) => m.name === 'clef')!;
const g = noticeRequest(gemma, 'msg'), c = noticeRequest(clef, 'msg');
ok('Gemma gets the site instruction with only the twenty, at no randomness, thinking off', g.temperature === 0 && g.messages[0].content.includes('fallacy-nirvana') && !g.messages[0].content.includes('fallacy-red-herring') && g.messages[1].content === 'msg' && g.chat_template_kwargs.enable_thinking === false);
ok('Clef gets one choice among the twenty and none', c.model === 'clef' && c.state === 'msg' && Object.keys(c.questions.pattern.criteria).length === 21 && 'none' in c.questions.pattern.criteria);
ok('Gemma names one or none', noticePick(gemma, { result: { response: 'fallacy-nirvana' } }) === 'fallacy-nirvana' && noticePick(gemma, { result: { response: 'none' } }) === null);
const answer = (choice: string, p: number) => ({ result: { answers: { pattern: { choice, probabilities: { [choice]: p } } } } });
ok('Clef counts only from 0.70, and never "none"', noticePick(clef, answer('fallacy-nirvana', 0.7)) === 'fallacy-nirvana' && noticePick(clef, answer('fallacy-nirvana', 0.69)) === null && noticePick(clef, answer('none', 0.99)) === null);
let threw = false; try { noticePick(clef, { result: {} }); } catch { threw = true; }
ok('a Clef reply with no answer is an error, not a quiet none', threw);
const report = noticeReport([
  { id: 'nirvana-1', want: 'fallacy-nirvana', got: 'fallacy-nirvana' }, { id: 'nirvana-2', want: 'fallacy-nirvana', got: 'fallacy-sunk-cost' },
  { id: 'nirvana-3', want: 'fallacy-nirvana', got: null }, { id: 'none-1', want: null, got: 'fallacy-nirvana' }, { id: 'none-2', want: null, got: null },
]).join('\n');
ok('counts follow the bar, with ids of what went wrong', /right, of cards offered for pattern messages: 1\/2/.test(report) && /pattern messages given a card: 2\/3/.test(report) && /everyday messages given a card: 1\/2 \(none-1\)/.test(report) && /nirvana-2/.test(report) && /misses the bar/.test(report), report);
