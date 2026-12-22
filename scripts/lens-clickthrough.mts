// A scripted clickthrough of the lens tray: open each of the eight lenses, put it down, come back to it, wipe it clean, and reset the whole set.
// It drives the Google Chrome already installed on this computer (playwright-core downloads no browser), against the local dev site.
//
//   npm run test:lenses                       starts its own dev server on port 5198 and stops it afterwards
//   LENS_TEST_URL=http://localhost:5173 npm run test:lenses     uses a server that is already running (left running)
//   LENS_TEST_SHOW=1 npm run test:lenses      shows the browser window instead of running it hidden
//
// It is kept out of `npm run check` on purpose: it needs Chrome and a free port, and the unit tests in tests/lens-keep-wipe.test.mts already pin the rules.
// It reads nothing from a person and sends nothing anywhere: every value typed is the fixed test text below, kept in the page's memory and gone when the browser closes.
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium, type Page, type Browser } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 5198;
const externalUrl = process.env.LENS_TEST_URL;
const BASE = externalUrl ?? `http://localhost:${PORT}`;
const TEXT = 'clickthrough note';
// The eight lenses, as the tray names them, in tray order.
const LENSES = ['Sight', 'Sound', 'Touch', 'Essence', 'Movement', 'Pattern', 'Nature', 'Story'] as const;

let pass = 0;
let fail = 0;
function check(ok: boolean, name: string, detail = '') {
  if (ok) { pass++; console.log(`PASS  ${name}`); } else { fail++; console.log(`FAIL  ${name}${detail ? ` (${detail})` : ''}`); }
}

async function startServer(): Promise<ChildProcess | null> {
  if (externalUrl) return null;
  const child = spawn(process.execPath, [`${root}node_modules/vite/bin/vite.js`, '--port', String(PORT), '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  child.stdout?.on('data', (d) => { log += d; });
  child.stderr?.on('data', (d) => { log += d; });
  for (let i = 0; i < 80; i++) {
    if (/Local:/.test(log)) return child;
    if (child.exitCode !== null) throw new Error(`The dev server stopped at once:\n${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error(`The dev server did not start in 20 seconds:\n${log}`);
}

const statusOf = (page: Page, lens: string) => page.locator('li', { has: page.getByRole('heading', { level: 2, name: lens, exact: true }) }).locator('[data-lens-status]').getAttribute('data-lens-status');
const keepers = (page: Page) => page.locator('[data-lens-keeper]');
const visibleKeeper = (page: Page) => page.locator('[data-lens-keeper]:not([hidden])');

async function agree(page: Page) {
  await page.goto(`${BASE}/senses`);
  await page.getByRole('button', { name: 'Agree, Enter' }).click();
  await page.getByRole('heading', { level: 2, name: 'Sight', exact: true }).waitFor();
}

// Open a lens from the tray and wait until its page is the one showing.
async function openLens(page: Page, lens: string) {
  await page.getByRole('button', { name: new RegExp(`^(Open|Edit) ${lens}$`) }).click();
  await visibleKeeper(page).first().waitFor();
}

async function putDown(page: Page) {
  // The visible words are "Put this down"; the accessible name is longer and differs by lens, so go by the words.
  await visibleKeeper(page).locator('button', { hasText: 'Put this down' }).first().click();
  await page.getByRole('heading', { level: 2, name: 'Sight', exact: true }).waitFor();
}

// Write the test text into the first free-text box on the lens page, if it has one. Not every lens page has one on its first card.
async function typeNote(page: Page): Promise<boolean> {
  const box = visibleKeeper(page).locator('textarea:visible, input[type=text]:visible').first();
  if (!(await box.count())) return false;
  await box.fill(TEXT);
  return true;
}

async function noteValue(page: Page): Promise<string | null> {
  const box = keepers(page).locator('textarea, input[type=text]').first();
  return (await box.count()) ? box.inputValue() : null;
}

async function run(browser: Browser) {
  const page = await browser.newPage();
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(String(e)));
  await agree(page);

  for (const lens of LENSES) {
    console.log(`\n${lens}`);
    check((await statusOf(page, lens)) === 'not-opened', `${lens}: starts as not opened`);
    await openLens(page, lens);
    check((await visibleKeeper(page).count()) === 1, `${lens}: its page is showing, and only its page`);
    const typed = await typeNote(page);
    // A lens with no text box on its first card gets a different proof: move on one card, so a put down has a place to remember. The page then reads "2 of N".
    // (A lens that took text is left on card 1, so the box we typed in is the one read back.)
    const moved = typed ? false : await visibleKeeper(page).getByRole('button', { name: 'Next', exact: true }).first().click().then(() => true, () => false);

    await putDown(page);
    const hidden = keepers(page).first();
    check((await hidden.getAttribute('hidden')) !== null, `${lens}: put down keeps the page mounted but hidden`);
    check((await hidden.getAttribute('inert')) !== null && (await hidden.getAttribute('aria-hidden')) === 'true', `${lens}: the hidden page is inert and hidden from a screen reader`);
    check((await statusOf(page, lens)) !== 'not-opened', `${lens}: the tray shows it as opened`);
    check((await statusOf(page, lens)) !== 'included', `${lens}: put down does not add it to the report`);

    await openLens(page, lens);
    if (moved) check((await visibleKeeper(page).getByText(/\b2 of \d+/).count()) > 0, `${lens}: it comes back on the card it was put down on`);
    if (typed) check((await noteValue(page)) === TEXT, `${lens}: what was typed is still there after put down and reopen`);
    await putDown(page);

    // Wipe: ask first, say no, then yes.
    await page.getByRole('button', { name: `Wipe ${lens} clean`, exact: true }).click();
    check((await page.getByRole('group', { name: `Wipe ${lens} clean?` }).count()) === 1, `${lens}: wipe asks before it clears anything`);
    await page.getByRole('button', { name: 'Keep it' }).click();
    check((await statusOf(page, lens)) !== 'not-opened', `${lens}: "Keep it" leaves it as it was`);
    await page.getByRole('button', { name: `Wipe ${lens} clean`, exact: true }).click();
    await page.getByRole('button', { name: 'Yes, wipe it clean' }).click();
    check((await statusOf(page, lens)) === 'not-opened', `${lens}: wiped, back to not opened`);
    check((await page.getByRole('status').filter({ hasText: `${lens} was wiped clean.` }).count()) === 1, `${lens}: the wipe is announced`);
    check((await keepers(page).count()) === 0, `${lens}: the wiped page is gone from the page, not just hidden`);

    await openLens(page, lens);
    if (typed) check((await noteValue(page)) === '', `${lens}: reopening after a wipe starts empty`);
    await putDown(page);
    await page.getByRole('button', { name: `Wipe ${lens} clean`, exact: true }).click();
    await page.getByRole('button', { name: 'Yes, wipe it clean' }).click();
  }

  console.log('\nReset all');
  for (const lens of ['Sight', 'Nature', 'Story']) { await openLens(page, lens); await typeNote(page); await putDown(page); }
  await page.getByRole('button', { name: /^Reset all lenses$/ }).click();
  check((await page.getByRole('group', { name: 'Reset all lenses?' }).count()) === 1, 'reset all asks before it clears anything');
  await page.getByRole('button', { name: 'Keep them' }).click();
  check((await statusOf(page, 'Nature')) !== 'not-opened', '"Keep them" leaves every lens as it was');
  await page.getByRole('button', { name: /^Reset all lenses$/ }).click();
  await page.getByRole('button', { name: 'Yes, reset them all' }).click();
  for (const lens of LENSES) check((await statusOf(page, lens)) === 'not-opened', `reset all: ${lens} is not opened`);
  check((await page.getByRole('status').filter({ hasText: 'Every lens was reset.' }).count()) === 1, 'reset all is announced');
  check((await page.getByRole('button', { name: /^Reset all lenses$/ }).count()) === 0, 'reset all disappears when nothing is open');

  check(problems.length === 0, 'no uncaught page errors during the whole run', problems.join(' | '));
  await page.close();
}

const server = await startServer();
let browser: Browser | undefined;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: !process.env.LENS_TEST_SHOW });
  await run(browser);
} catch (e) {
  fail++;
  console.log(`FAIL  the run stopped: ${(e as Error).message.split('\n').slice(0, 12).join(' | ')}`);
} finally {
  await browser?.close();
  server?.kill();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
