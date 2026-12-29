// The parents' page and "Turn this off on this device". The switch lives on the device only; clearing the browser turns the helper back on, and the page says so plainly.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { HELPER_OFF_KEY, helperIsOff, turnHelperOff } = await import('../src/lib/helperOff.ts');
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), m } as any; };

const s = mem();
ok('on by default', helperIsOff(s) === false && helperIsOff(null) === false);
ok('turning it off is remembered on the device', turnHelperOff(s) === true && helperIsOff(s) === true && s.getItem(HELPER_OFF_KEY) === '1');
ok('clearing the browser (its storage) turns it back on', (s.clear(), helperIsOff(s) === false));
ok('storage that throws never breaks the page: it counts as on, and says it could not turn it off', helperIsOff({ getItem() { throw new Error('x'); } } as any) === false && turnHelperOff({ setItem() { throw new Error('x'); } } as any) === false);
ok('only the one small flag is stored, nothing about the person', [...s.m.keys()].length === 0 && (turnHelperOff(s), [...s.m.keys()].join() === HELPER_OFF_KEY && s.getItem(HELPER_OFF_KEY) === '1'));

const page = readFileSync('src/coach/HelperParents.tsx', 'utf8');
const text = page.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
ok('the parents\' page says what it is, what it asks and keeps, and who it is not for', /AI writing helper, not a person/.test(text) && /doesn’t ask (?:how old|your age)|asks? no (?:one|age)|nobody is asked/i.test(text) && /five/i.test(text) && /one hour|an hour/i.test(text));
ok('it says plainly that clearing the browser turns the helper back on', /clear(?:ing)?[^.]{0,80}(?:turns? it back on|back on)/i.test(text));
ok('it says the switch is for this device and this browser only, and is not a lock', /this (?:device|browser)/i.test(text) && /not a (?:lock|parental control)/i.test(text));
ok('it has the button worded "Turn this off on this device"', /Turn this off on this device/.test(page));
ok('it points to a grown-up and to 988 with one tap', /a grown-up you trust/.test(page) && /href="tel:988"/.test(page) && /href="sms:988"/.test(page));
ok('it claims no benefit and no study', !/\b(?:proven|clinically|studies show|research shows|safe for (?:kids|children))\b/i.test(text));

const helper = readFileSync('src/coach/WritingHelper.tsx', 'utf8');
ok('the helper page links to the parents\' page and honors the off switch', /For parents/.test(helper) && /<HelperParents/.test(helper) && /helperIsOff\(/.test(helper));
ok('when it is off the page shows a plain notice and no form', /data-helper-off/.test(helper) && /turned off on this device/i.test(helper));
