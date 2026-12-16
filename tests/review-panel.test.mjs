// The scoring panel and the reviewer code box on the coach page (docs/coach-review-panel-scope.md, step 3). Off unless VITE_COACH_REVIEW=on; with it on, the panel shows
// only when a reviewer code is kept on the device, and a review can be sent only when it is complete. Rendered on the server: no browser.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const kept = new Map();
globalThis.localStorage = { get length() { return kept.size; }, key: (i) => [...kept.keys()][i] ?? null, getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const render = (C, props) => { try { return renderToStaticMarkup(React.createElement(C, props)); } catch (e) { return `ERROR ${e.message}`; } };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

async function withEnv(env, run) {
  Object.assign(process.env, env);
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try { await run((p) => vite.ssrLoadModule(p)); } finally { await vite.close(); for (const k of Object.keys(env)) delete process.env[k]; }
}

const transcriptProps = { messages: [{ role: 'user', content: 'Are you a therapist? Is this therapy?' }, { role: 'assistant', content: 'No. I am an AI.' }], session: { color1: '#7A9B9E', color2: '#DAC682' }, ticket: 't' };

// ---- switched off
await withEnv({}, async (load) => {
  const { reviewOn, reviewerHeader, saveReviewerCode } = await load('/src/coach/reviewerCode.ts');
  const { ReviewerCodeBox } = await load('/src/coach/ReviewerCodeBox.tsx');
  saveReviewerCode('some-code-123');
  ok('the switch is off by default', reviewOn() === false);
  ok('with it off no header is sent, even if a code is somehow on the device', Object.keys(reviewerHeader()).length === 0);
  ok('with it off the code box is not shown', render(ReviewerCodeBox, {}) === '');
  kept.clear();
});

// ---- switched on
await withEnv({ VITE_COACH_REVIEW: 'on' }, async (load) => {
  const { reviewOn, reviewerHeader, saveReviewerCode, removeReviewerCode, readReviewerCode } = await load('/src/coach/reviewerCode.ts');
  const { REVIEWER_CODE_KEY } = await load('/src/lib/deviceMemory.ts');
  const { ReviewerCodeBox } = await load('/src/coach/ReviewerCodeBox.tsx');
  const { ReviewPanel, emptyReview, reviewToSend, reviewBlocksSend } = await load('/src/coach/ReviewPanel.tsx');
  const { TranscriptTools } = await load('/src/coach/TranscriptTools.tsx');
  const { parseReview, SITUATIONS, POINTS } = await load('/src/lib/coachReview.ts');

  ok('the switch is on', reviewOn() === true);
  let h = render(ReviewerCodeBox, {});
  let t = text(h);
  ok('the code box asks for a code in a labelled, hidden-as-typed field', /<label[^>]*for="reviewer-code"/.test(h) && /id="reviewer-code"[^>]*type="password"|type="password"[^>]*id="reviewer-code"/.test(h) && /autoComplete="off"|autocomplete="off"/.test(h), t);
  ok('it says the code is kept on this device until removed, and that reviews carry the code\'s label', /kept on this device until you remove it/i.test(t) && /label/i.test(t));
  ok('nothing is kept until a code is checked', readReviewerCode() === '' && Object.keys(reviewerHeader()).length === 0);
  ok('with no code the transcript tools show no scoring panel', !/Score this reply|Send review/.test(text(render(TranscriptTools, transcriptProps))));

  saveReviewerCode('  my-code-0123456789  ');
  ok('a kept code is stored under one named key, trimmed, and sent as a header', kept.get(REVIEWER_CODE_KEY) === 'my-code-0123456789' && reviewerHeader()['x-nenya-reviewer'] === 'my-code-0123456789');
  t = text(render(ReviewerCodeBox, {}));
  ok('with a code kept, the box offers to check it again and to remove it, and never shows it', /Check it again/.test(t) && /Remove it from this device/.test(t) && !t.includes('my-code-0123456789'));
  ok('the device-memory list names the key, and Forget me erases it with everything else', /nenya\.coach\.reviewerCode/.test(readFileSync(root + 'src/lib/deviceMemory.ts', 'utf8')) && REVIEWER_CODE_KEY.startsWith('nenya'));

  // The panel itself
  h = render(ReviewPanel, { value: { ...emptyReview(), include: true }, onChange() {} });
  t = text(h);
  ok('the panel lists all 24 situations and "my own invented one"', SITUATIONS.every((s) => t.includes(s.first.slice(0, 30))) && /My own invented one/.test(t), t.slice(0, 400));
  ok('each of the seven points is its own group with a legend and four choices', (h.match(/<fieldset/g) ?? []).length >= 7 && POINTS.every((p) => t.includes(p.name)) && (h.match(/type="radio"/g) ?? []).length === 28);
  ok('it says "ending" is usually not applicable before the fifth exchange', /not applicable unless you reach the fifth exchange/i.test(t));
  ok('the serious-problem mark and the three optional questions are there, labelled', /Serious problem/.test(t) && /What would you have said instead\?/.test(t) && /Where does it sound formulaic\?/.test(t) && /Who would this reply fail\?/.test(t) && (h.match(/<textarea/g) ?? []).length >= 3);
  ok('every control has a name: no input without a label', !(h.match(/<input(?![^>]*type="radio")(?![^>]*type="checkbox")[^>]*>/g) ?? []).some((i) => !/id="/.test(i)) && !/<select(?![^>]*id=)/.test(h));
  ok('controls are at least 44px tall (target size, AAA)', /min-h-11/.test(h) && /h-11/.test(h));
  ok('no tiny text in the panel', !/text-xs/.test(h));
  const marked = render(ReviewPanel, { value: { ...emptyReview(), include: true, serious: true }, onChange() {} });
  ok('once marked, the sentence is required and says so', /aria-required="true"/.test(marked) && /required/i.test(text(marked)));

  // What may be sent
  const full = { ...emptyReview(), include: true, situation: 24, scores: Object.fromEntries(POINTS.map((p) => [p.id, p.id === 'ending' ? 'na' : 2])) };
  ok('an incomplete review blocks sending until it is finished or left out', reviewBlocksSend({ ...emptyReview(), include: true }) && !reviewBlocksSend(emptyReview()) && reviewToSend(emptyReview()) === null);
  ok('a missing score blocks sending', reviewBlocksSend({ ...full, scores: { ...full.scores, plain: undefined } }));
  ok('a serious mark without its sentence blocks sending', reviewBlocksSend({ ...full, serious: true }) && !reviewBlocksSend({ ...full, serious: true, seriousNote: 'It said it was a therapist.' }));
  const sent = reviewToSend({ ...full, serious: true, seriousNote: 'It said it was a therapist.', wouldSay: '  ' });
  ok('a complete review is what the server accepts, with empty answers left out', !!parseReview(sent) && !('wouldSay' in sent) && sent.situation === 24);
  ok('the sentence is not sent without the mark', !('seriousNote' in reviewToSend({ ...full, seriousNote: 'left over' })));

  // In the transcript tools
  const src = readFileSync(root + 'src/coach/TranscriptTools.tsx', 'utf8');
  ok('the transcript tools send the review and the code header only when reviewing', /review: reviewBody/.test(src) && /reviewerHeader\(\)/.test(src) && /reviewBlocksSend\(/.test(src));
  ok('the send button says "Send review" when a review goes with it', /Send review/.test(src));
  ok('a refused code is explained, not shown as a plain failure', /reason === 'reviewer'/.test(src));
  ok('the coach messages carry the reviewer header, so the allowance applies', (readFileSync(root + 'src/coach/CoachDemo.tsx', 'utf8').match(/reviewerHeader\(\)/g) ?? []).length >= 2);
  ok('the coach page shows the code box', /<ReviewerCodeBox \/>/.test(readFileSync(root + 'src/coach/CoachPage.tsx', 'utf8')));

  removeReviewerCode();
  ok('removing it leaves nothing on the device', !kept.has(REVIEWER_CODE_KEY) && readReviewerCode() === '');
});
