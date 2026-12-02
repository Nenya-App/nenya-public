// The sharing card of partner practice as rendered (src/cell/CellPage.tsx, SharePanel): what each person is shown in each state of a request, and which button
// sends which answer. Rendered on the server (as tests/new-screens.test.mjs does). No DOM library is used, so a "click" calls the button's own handler, found in
// the element tree the component returns; it does not check focus, keyboard use or layout.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const store = {};
globalThis.localStorage = {
  get length() { return Object.keys(store).length; },
  key: (i) => Object.keys(store)[i] ?? null,
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };

const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const decode = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const ASKED = 'The other person asks to share this whole conversation with Nenya. It includes your words and theirs, with the times. A person at Nenya would read it. It is kept for 90 days, then deleted. Nenya cannot confirm it matches what was written.';
const WAITING = 'Waiting for the other person to answer. Nothing has been sent. The request lapses after 10 minutes.';
const SENDING = 'You both agreed. Sending now.';
const THEIRS_SENDS = 'You agreed. The other person’s device sends it.';
const SHARED = 'The conversation was shared with Nenya, because you both agreed.';
const DECLINED = 'It was not shared. Nothing was sent.';
const RAN_OUT = 'The request ran out. Nothing was sent.';
const OFFER = 'Either of you can ask. It is shared only if the other person agrees.';
const STATUS = [WAITING, SENDING, THEIRS_SENDS, SHARED, DECLINED, RAN_OUT];

try {
  const { SharePanel } = await vite.ssrLoadModule('/src/cell/CellPage.tsx');

  const calls = [];
  const props = (over = {}) => ({ share: null, shared: false, busy: false, canAsk: true, onAsk: () => calls.push(['ask']), onAnswer: (agree) => calls.push(['answer', agree]), ...over });
  const req = (state, mine) => ({ req: '0'.repeat(16), mine, state });
  const html = (over) => renderToStaticMarkup(React.createElement(SharePanel, props(over)));
  const textOf = (node) => (typeof node === 'string' ? node : Array.isArray(node) ? node.map(textOf).join('') : React.isValidElement(node) ? textOf(node.props.children) : '');
  /** Every element with a click handler in what the component returns, with its label. */
  const buttons = (over) => {
    const found = [];
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!React.isValidElement(node)) return;
      if (node.props.onClick) found.push({ label: textOf(node.props.children).trim(), disabled: !!node.props.disabled, click: node.props.onClick });
      walk(node.props.children);
    };
    walk(SharePanel(props(over)));
    return found;
  };
  const labels = (over) => buttons(over).map((b) => b.label).join('|');
  const renderedLabels = (h) => [...h.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => decode(m[1])).join('|');
  const shows = (over, one) => { const t = decode(html(over)); return STATUS.every((s) => t.includes(s) === (s === one)); };

  // The person who is asked.
  const asked = { share: req('pending', false) };
  let h = html(asked);
  ok('the person who is asked sees what would be shared, that No sends nothing, and exactly two buttons: yes and no', decode(h).includes(ASKED) && decode(h).includes('If you say No, nothing is sent.') && renderedLabels(h) === 'Yes, share it|No, send nothing', renderedLabels(h));
  ok('the question is announced as an alert', /<div role="alert"[^>]*><p>The other person asks to share/.test(h));
  ok('no status line is shown with the question', shows(asked, null));
  calls.length = 0;
  buttons(asked).find((b) => b.label === 'Yes, share it').click();
  ok('"Yes, share it" answers yes, once, and does nothing else', JSON.stringify(calls) === '[["answer",true]]', JSON.stringify(calls));
  calls.length = 0;
  buttons(asked).find((b) => b.label === 'No, send nothing').click();
  ok('"No, send nothing" answers no, once, and does nothing else', JSON.stringify(calls) === '[["answer",false]]', JSON.stringify(calls));
  ok('while an answer is being sent both buttons are disabled', buttons({ ...asked, busy: true }).every((b) => b.disabled) && (html({ ...asked, busy: true }).match(/<button[^>]*disabled=""/g) ?? []).length === 2);
  ok('otherwise both are enabled, even with nothing yet on the asked person\'s screen', buttons({ ...asked, canAsk: false }).every((b) => !b.disabled));
  ok('the question is still asked if an earlier share was made in this cell', decode(html({ ...asked, shared: true })).includes(ASKED) && labels({ ...asked, shared: true }) === 'Yes, share it|No, send nothing');

  // The other states, none of which offers a yes or a no.
  const asker = 'Ask to share the conversation';
  ok('the asker who is waiting sees that nothing has been sent, and no button', shows({ share: req('pending', true) }, WAITING) && labels({ share: req('pending', true) }) === '');
  ok('once both agreed, the asker is told it is being sent', shows({ share: req('agreed', true) }, SENDING) && labels({ share: req('agreed', true) }) === '');
  ok('once both agreed, the other person is told the asker\'s device sends it', shows({ share: req('agreed', false) }, THEIRS_SENDS) && labels({ share: req('agreed', false) }) === '');
  ok('a used request tells either person it was shared', [true, false].every((mine) => shows({ share: req('used', mine) }, SHARED) && labels({ share: req('used', mine) }) === ''));
  ok('a confirmation of sending is shown as shared, whatever the last state seen', ['agreed', 'expired'].every((s) => shows({ share: req(s, true), shared: true }, SHARED)) && shows({ shared: true }, SHARED));
  ok('after a no, either person sees that nothing was sent, with the offer to ask again', [true, false].every((mine) => shows({ share: req('declined', mine) }, DECLINED) && decode(html({ share: req('declined', mine) })).includes(OFFER) && labels({ share: req('declined', mine) }) === asker));
  ok('a lapsed request is shown as run out, with the offer to ask again', [true, false].every((mine) => shows({ share: req('expired', mine) }, RAN_OUT) && labels({ share: req('expired', mine) }) === asker));
  ok('with no request there is the offer and no status line', shows({}, null) && decode(html({})).includes(OFFER) && renderedLabels(html({})) === asker);
  // A report the mailbox could not confirm keeping: the card makes no claim either way, and offers to ask again. (No wording for this state has been approved.)
  ok('a failed send shows no status line (neither shared nor not shared), with the offer to ask again', [true, false].every((mine) => shows({ share: req('failed', mine) }, null) && labels({ share: req('failed', mine) }) === asker));
  calls.length = 0;
  buttons({})[0].click();
  ok('"Ask to share the conversation" asks, and answers nothing', JSON.stringify(calls) === '[["ask"]]', JSON.stringify(calls));
  ok('the ask button is disabled with no messages yet, and while a request is being sent', buttons({ canAsk: false })[0].disabled && buttons({ busy: true })[0].disabled && !buttons({})[0].disabled);
  ok('every state keeps the words about leaving and emergencies', [{}, asked, { share: req('pending', true) }, { share: req('used', true) }, { share: req('declined', false) }].every((o) => decode(html(o)).includes('you do not need their agreement to leave: close the cell')));
} finally {
  await vite.close();
}
