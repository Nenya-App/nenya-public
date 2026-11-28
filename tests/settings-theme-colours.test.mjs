// The settings panel (owner, 2026-11-28): every colour choice is in the Theme card, and the empty space under the controls in the wide
// breathing panel says that there is more to scroll to.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
globalThis.localStorage ??= { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} };
const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const render = (C, props) => { try { return renderToStaticMarkup(React.createElement(C, props)); } catch (e) { return `ERROR ${e.message}`; } };
const noop = () => {};

try {
  const { AccessibilitySettingsContent } = await vite.ssrLoadModule('/src/app/components/AccessibilitySettings.tsx');
  const { ThemeProvider } = await vite.ssrLoadModule('/src/app/components/ThemeProvider.tsx');
  const { SETTINGS_CARD_IDS } = await vite.ssrLoadModule('/src/lib/settingsCards.ts');
  const props = { breathingEnabled: true, orbitEnabled: true, breathingStrength: 50, onBreathingToggle: noop, onOrbitToggle: noop, onStrengthChange: noop, onTextSizeChange: noop, cvMode: '', onCvModeChange: noop };
  const panel = (p) => render((q) => React.createElement(ThemeProvider, null, React.createElement(AccessibilitySettingsContent, q)), p);
  // The part of the page belonging to one card: from its body to the next card's heading.
  const body = (html, id) => {
    const from = html.indexOf(`id="a11y-${id}-body"`);
    const next = html.indexOf('<section class="rounded-lg border border-border">', from);
    return from < 0 ? '' : html.slice(from, next < 0 ? undefined : next);
  };

  const h = panel(props);
  const theme = body(h, 'theme');
  ok('the panel renders', !h.startsWith('ERROR'), h.slice(0, 200));
  ok('Theme holds light and dark', theme.includes('Light') && theme.includes('Dark'), theme.slice(0, 200));
  ok('Theme holds the vision mode', theme.includes('Vision mode') && theme.includes('Red-Green (D)') && theme.includes('Monochrome'));
  ok('Theme holds the breathing colours and the orb colours', theme.includes('Breathing colours') && theme.includes('Orb colours'));
  ok('Theme holds the outer glow colours, with the width beside them', theme.includes('name="orb-halo"') && theme.includes('name="orb-halo-width"'));
  const logo = body(h, 'logo-look');
  ok('Logo look keeps the shape and movement choices, and no colour choice', logo.includes('name="inner-orbs"') && logo.includes('Outer ring movement') && !/name="(breath-colours|orb-colours|orb-halo)/.test(logo), logo.slice(0, 200));
  ok('there is no separate Vision mode card', !SETTINGS_CARD_IDS.includes('vision') && !h.includes('a11y-vision'));
  ok('each colour choice appears once', (h.match(/Red-Green \(D\)/g) ?? []).length === 1 && (h.match(/id="breath-colours-one"/g) ?? []).length === 1 && (h.match(/id="orb-colours-one"/g) ?? []).length === 1);

  const off = body(panel({ ...props, breathingEnabled: false, orbitEnabled: false }), 'theme');
  ok('with the breathing and the orbit off, their colours are not offered and the vision mode still is', !off.includes('Breathing colours') && !off.includes('Orb colours') && !off.includes('name="orb-halo') && off.includes('Vision mode'));
  const small = body(panel({ ...props, compact: true }), 'theme');
  ok('on pages without the breathing animations, Theme is light and dark only', small.includes('Light') && !small.includes('Vision mode') && !small.includes('Breathing colours') && !small.includes('Orb colours'));

  // Changes made in Theme are announced even while Logo look is closed: the polite message is outside every card.
  const src = readFileSync(root + 'src/app/components/AccessibilitySettings.tsx', 'utf8');
  ok('the polite message about a change is outside the cards', (src.match(/\{lookMessage\}/g) ?? []).length === 1 && src.indexOf('{lookMessage}') < src.indexOf("card('theme'"));

  // The wide breathing panel: the space under the controls says there is more.
  const popout = readFileSync(root + 'src/app/components/BreathingPopout.tsx', 'utf8');
  const note = popout.match(/<div className="([^"]*)">\s*<p className="([^"]*)">Scroll for more options<\/p>/);
  ok('the space under the controls says "Scroll for more options"', !!note);
  ok('it comes after the controls, fills the rest of the column, and shows only where there are two columns', !!note && popout.indexOf('<AccessibilitySettingsContent') < popout.indexOf('Scroll for more options') && /(^| )hidden( |$)/.test(note[1]) && /md:flex/.test(note[1]) && /flex-1/.test(note[1]));
  ok('it stays in view while the panel is scrolled, in text that reads on both themes', !!note && /sticky/.test(note[2]) && /text-muted-foreground|text-foreground/.test(note[2]));
} finally {
  await vite.close();
}
